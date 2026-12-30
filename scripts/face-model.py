#!/usr/bin/env python3
"""Makes public/face/match-1/faces.bin, the two networks of "Photos of me", from OpenCV's own (github.com/opencv/opencv_zoo):

    face_detection_yunet_2023mar.onnx     (MIT)          finds faces
    face_recognition_sface_2021dec.onnx   (Apache 2.0)   tells them apart

as plain steps for native/face/src/net.rs, each weight a whole number of 8 bits with one scale an output (a quarter of the size;
the same answers, native/face/README.md).

    python3 scripts/face-model.py yunet.onnx sface.onnx public/face/match-1/faces.bin     (needs onnx, onnxruntime, numpy)
"""
import struct, sys, tempfile
import numpy as np, onnx, onnxruntime as ort
from onnx import numpy_helper as nh

yunet, sface, dest = sys.argv[1:4]


def n(*v):
    return struct.pack(f"<{len(v)}I", *map(int, v))


def f(a):
    a = np.asarray(a, "<f4").ravel()
    return n(a.size) + a.tobytes()


def w(a):
    a = a.reshape(a.shape[0], -1)
    s = np.maximum(np.abs(a).max(axis=1), 1e-9) / 127
    q = np.clip(np.round(a / s[:, None]), -127, 127).astype(np.int8)
    return f(s) + n(q.size) + q.tobytes()


def folded(path):
    """With what never changes worked out beforehand (batch norms into their convolutions)."""
    m = onnx.load(path)
    own = {i.name for i in m.graph.initializer}
    keep = [i for i in m.graph.input if i.name not in own]
    del m.graph.input[:]
    m.graph.input.extend(keep)
    m.ir_version = max(m.ir_version, 7)
    with tempfile.TemporaryDirectory() as t:
        onnx.save(m, f"{t}/a.onnx")
        so = ort.SessionOptions()
        so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
        so.optimized_model_filepath = f"{t}/b.onnx"
        so.log_severity_level = 3
        ort.InferenceSession(f"{t}/a.onnx", so, providers=["CPUExecutionProvider"])
        return onnx.load(f"{t}/b.onnx")


def net(path, wanted):
    g = folded(path).graph
    I = {i.name: nh.to_array(i) for i in g.initializer}
    ids = {g.input[0].name: 0}
    same = {}
    out, count = b"", 0
    at = lambda x: ids[same.get(x, x)]
    for k in g.node:
        a = {x.name: onnx.helper.get_attribute_value(x) for x in k.attribute}
        x, y = k.input[0], k.output[0]
        # The shape is known without these, and the last squash is done where it is read.
        if k.op_type in ("Transpose", "Reshape", "Flatten", "Sigmoid", "Dropout", "Identity"):
            same[y] = same.get(x, x)
            continue
        extra = []
        if k.op_type == "Conv":
            W, B = I[k.input[1]], I[k.input[2]]
            side, stride = W.shape[2], a["strides"][0]
            assert side in (1, 3) and list(a["pads"]) == [side // 2] * 4
            if a.get("group", 1) == 1:
                code, body = 0, n(side, stride, W.shape[0]) + w(W) + f(B)
            else:
                assert W.shape[1] == 1 and side == 3
                code, body = 1, n(stride) + w(W) + f(B)
        elif k.op_type == "Relu":
            code, body = 2, f([])
        elif k.op_type == "PRelu":
            code, body = 2, f(I[k.input[1]])
        elif k.op_type == "MaxPool":
            assert list(a["kernel_shape"]) == [2, 2]
            code, body = 3, b""
        elif k.op_type == "Resize":
            code, body = 4, b""
        elif k.op_type == "Add":
            code, body = 5, n(at(k.input[1]))
        elif k.op_type == "Sub":
            code, body = 6, f([1.0]) + f(-I[k.input[1]])
        elif k.op_type == "Mul":
            code, body = 6, f(I[k.input[1]]) + f([0.0])
        elif k.op_type == "BatchNormalization":
            s, b, mean, var = (I[i] for i in k.input[1:5])
            m = s / np.sqrt(var + a["epsilon"])
            code, body = 6, f(m) + f(b - mean * m)
        elif k.op_type == "Gemm":
            W = I[k.input[1]] if a.get("transB") else I[k.input[1]].T
            code, body = 7, n(W.shape[0]) + w(W) + f(I[k.input[2]])
        else:
            raise SystemExit(k.op_type)
        ids[y] = len(ids)
        out += n(code, at(x), ids[y]) + body
        count += 1
    wanted = wanted or [g.output[0].name]
    return n(count, len(ids)) + out + n(len(wanted), *[at(x) for x in wanted])


heads = [f"{k}_{s}" for k in ("cls", "obj", "bbox", "kps") for s in (8, 16, 32)]
data = b"PFM1" + net(yunet, heads) + net(sface, None)
open(dest, "wb").write(data)
print(len(data), "bytes")
