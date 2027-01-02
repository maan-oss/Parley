# realesr-animevideov3 (BSD-3, xinntao): its weights read with a loader that takes tensors and nothing else, run by onnxruntime.
import zipfile,pickle,collections,numpy as np,onnx,onnxruntime as ort,sys,glob,os
from onnx import helper as h,numpy_helper as nh,TensorProto as TP
from PIL import Image
z=zipfile.ZipFile(os.environ.get('ESRGAN', 'realesr-animevideov3.pth'));root=z.namelist()[0].split('/')[0]
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if (m,n)==('collections','OrderedDict'):return collections.OrderedDict
        if (m,n)==('torch._utils','_rebuild_tensor_v2'):return lambda st,off,size,stride,*a:np.lib.stride_tricks.as_strided(st[off:],size,[x*st.itemsize for x in stride]).copy()
        if m=='torch' and n in('FloatStorage','HalfStorage'):return n
        raise ValueError(m+'.'+n)
    def persistent_load(s,p):return np.frombuffer(z.read(f'{root}/data/{p[2]}'),'<f4' if p[1]=='FloatStorage' else '<f2').astype('f4')
d=U(z.open(f'{root}/data.pkl')).load();d=d.get('params',d.get('params_ema',d)) if 'params' in d or 'params_ema' in d else d
ids=sorted({int(k.split('.')[1]) for k in d});N=[];I=[];x='x'
for i in ids:
    w=d[f'body.{i}.weight'];o=f'o{i}'
    if w.ndim==4:I+=[nh.from_array(w,f'w{i}'),nh.from_array(d[f'body.{i}.bias'],f'b{i}')];N.append(h.make_node('Conv',[x,f'w{i}',f'b{i}'],[o],pads=[1]*4))
    else:I.append(nh.from_array(w.reshape(-1,1,1),f'p{i}'));N.append(h.make_node('PRelu',[x,f'p{i}'],[o]))
    x=o
N.append(h.make_node('DepthToSpace',[x],['s'],blocksize=4,mode='CRD'));I.append(nh.from_array(np.array([1,1,4,4],'f4'),'sc'));N.append(h.make_node('Resize',['x','','sc'],['r'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'));N.append(h.make_node('Add',['s','r'],['y']))
m=h.make_model(h.make_graph(N,'g',[h.make_tensor_value_info('x',TP.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('y',TP.FLOAT,None)],I),opset_imports=[h.make_opsetid('',17)]);m.ir_version=8
S=ort.InferenceSession(m.SerializeToString(),providers=['CPUExecutionProvider'])
def run(rgb):return np.clip(S.run(None,{'x':rgb.transpose(2,0,1)[None].astype('f4')})[0][0].transpose(1,2,0),0,1)
def up(im):
    """4x, its edge kept clean: the picture is filled out past its edge with the white border, the edge itself enlarged apart."""
    a=np.array(im.convert('RGBA')).astype('f4')/255;al=a[...,3:];rgb=a[...,:3]*al+(1-al)
    o=run(np.pad(rgb,((8,8),(8,8),(0,0)),constant_values=1))[32:-32,32:-32]
    A=run(np.pad(np.repeat(al,3,2),((8,8),(8,8),(0,0))))[32:-32,32:-32].mean(-1)
    A=np.clip((A-.5)*1.0+.5,0,1)
    c=np.where(A[...,None]>.02,np.clip((o-(1-A[...,None]))/np.maximum(A[...,None],.02),0,1),1)
    return Image.fromarray((np.dstack([c,A])*255+.5).astype('uint8'))
