# Parley AI's native engine for the native app (arm64-v8a), built once by native/android/build-ai.sh into jniLibs, as the Rust
# engine is, so a Gradle build never compiles llama.cpp. The same sources as the web-view app's (android/app/src/main/cpp),
# with the JNI names of app.parley.android.ai.ParleyAiNative. The build follows llama.cpp's own Android example: llama and ggml as shared
# libraries, and one CPU backend per family of phone chip, loaded at run time (ggml_backend_load_all_from_path) so each phone
# gets the fastest code it can run.
#
# llama.cpp comes from one pinned commit, checked against its SHA-256, so every build runs the code that was tested
# (tools/native-ai/smoke.cpp). LLAMA_SRC points at a local checkout instead.
cmake_minimum_required(VERSION 3.22)
project(parley_ai C CXX)
set(CMAKE_CXX_STANDARD 17)

set(LLAMA_SRC "" CACHE PATH "llama.cpp checkout (empty: download the pinned commit)")
if(NOT LLAMA_SRC)
    include(FetchContent)
    set(LLAMA_COMMIT 0c93da0d76cbbb62489684e048407cfeff73bd31)
    FetchContent_Declare(llama_cpp
        URL https://github.com/ggml-org/llama.cpp/archive/${LLAMA_COMMIT}.tar.gz
        URL_HASH SHA256=cc167f4585c7953ce26d81f749b9985a1cecfc5c6c7ef4b0b202972270c36b18
        DOWNLOAD_EXTRACT_TIMESTAMP TRUE)
    FetchContent_GetProperties(llama_cpp)
    if(NOT llama_cpp_POPULATED)
        FetchContent_Populate(llama_cpp)
    endif()
    set(LLAMA_SRC ${llama_cpp_SOURCE_DIR})
endif()
set(BUILD_SHARED_LIBS ON CACHE BOOL "" FORCE)
set(LLAMA_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_TOOLS OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_SERVER OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_APP OFF CACHE BOOL "" FORCE)
set(LLAMA_CURL OFF CACHE BOOL "" FORCE)
set(LLAMA_OPENSSL OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_COMMON ON CACHE BOOL "" FORCE)
set(GGML_NATIVE OFF CACHE BOOL "" FORCE)
set(GGML_BACKEND_DL ON CACHE BOOL "" FORCE)
set(GGML_CPU_ALL_VARIANTS ON CACHE BOOL "" FORCE)
set(GGML_LLAMAFILE OFF CACHE BOOL "" FORCE)
set(GGML_OPENMP OFF CACHE BOOL "" FORCE)
add_subdirectory(${LLAMA_SRC} llama)

add_library(parley_ai SHARED parley_ai_jni.cpp parley_ai_core.cpp)
target_include_directories(parley_ai PRIVATE ${CMAKE_CURRENT_LIST_DIR} ${LLAMA_SRC}/include ${LLAMA_SRC}/common
                           ${LLAMA_SRC}/ggml/include)
target_link_libraries(parley_ai PRIVATE llama llama-common ggml log)
# Keeps the library's size down: only the JNI entry points need to be visible.
target_link_options(parley_ai PRIVATE -Wl,--gc-sections -Wl,--exclude-libs,ALL)
