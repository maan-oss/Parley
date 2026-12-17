# Parley AI's native engine for Android (arm64-v8a), built by tools/native-ai/build-android.sh with the NDK, not by Gradle:
# the built libraries are kept in android/app/src/main/jniLibs/arm64-v8a, so building the app needs no NDK. The build follows
# llama.cpp's own Android example: llama and ggml as shared libraries, and one CPU backend per family of phone chip, loaded
# at run time (ggml_backend_load_all_from_path) so each phone gets the fastest code it can run.
cmake_minimum_required(VERSION 3.22)
project(parley_ai C CXX)
set(CMAKE_CXX_STANDARD 17)

set(LLAMA_SRC "" CACHE PATH "llama.cpp checkout")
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
