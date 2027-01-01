// Auxiliar para Windows x64, compilado com os cabeçalhos do whisper.cpp b5907.
// stdin = tamanho uint32 LE e PCM16 mono a 16 kHz. stdout = uma linha UTF-8.
// Carrega o modelo uma vez. Cada frase tem o seu próprio estado, sem histórico.
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#include <fcntl.h>
#include <io.h>
#include <cstdint>
#include <cstdio>
#include <string>
#include <vector>
#include "whisper.h"

int main() {
    _setmode(_fileno(stdin), _O_BINARY);
    _setmode(_fileno(stdout), _O_BINARY);
    if (!SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_APPLICATION_DIR | LOAD_LIBRARY_SEARCH_SYSTEM32)) return 1;
    auto module = LoadLibraryW(L"whisper.dll");
    if (!module) return 2;
#define LOAD(f) auto fn_##f = reinterpret_cast<decltype(&f)>(GetProcAddress(module, #f)); if (!fn_##f) return 3
    LOAD(whisper_context_default_params);
    LOAD(whisper_init_from_file_with_params_no_state);
    LOAD(whisper_full_default_params);
    LOAD(whisper_init_state);
    LOAD(whisper_full_with_state);
    LOAD(whisper_full_n_segments_from_state);
    LOAD(whisper_full_get_segment_text_from_state);
    LOAD(whisper_free_state);
    LOAD(whisper_free);
#undef LOAD
    auto ggml = LoadLibraryW(L"ggml.dll");
    if (!ggml) return 9;
    auto backends = reinterpret_cast<decltype(&ggml_backend_load)>(
        GetProcAddress(ggml, "ggml_backend_load"));
    auto device = reinterpret_cast<decltype(&ggml_backend_dev_by_type)>(
        GetProcAddress(ggml, "ggml_backend_dev_by_type"));
    if (!backends || !device) return 10;
    if (!backends("ggml-cpu-x64.dll") || !backends("ggml-cuda.dll")) return 12;
    if (!device(GGML_BACKEND_DEVICE_TYPE_GPU)) return 11;
    auto cfg = fn_whisper_context_default_params();
    cfg.use_gpu = true;
    auto *ctx = fn_whisper_init_from_file_with_params_no_state("ggml-large-v3-turbo-q5_0.bin", cfg);
    if (!ctx) return 4;
    auto params = fn_whisper_full_default_params(WHISPER_SAMPLING_BEAM_SEARCH);
    params.language = "pt";
    params.no_context = true;
    params.no_timestamps = true;
    params.print_progress = params.print_realtime = params.print_timestamps = false;
    params.n_threads = 5;
    params.temperature_inc = 0.0f;
    params.suppress_nst = true;
    params.beam_search.beam_size = 5;
    params.initial_prompt = "Português europeu. Conversa com a Nuvem sobre o dia, a família, o bebé e a alimentação.";
    std::puts("ready");
    std::fflush(stdout);
    uint32_t size;
    while (std::fread(&size, sizeof(size), 1, stdin) == 1) {
        if (size < 3200 || size > 960000 || size % 2) return 5;
        std::vector<int16_t> pcm(size / 2);
        if (std::fread(pcm.data(), 1, size, stdin) != size) return 6;
        std::vector<float> audio(pcm.size());
        for (size_t i = 0; i < pcm.size(); ++i) audio[i] = pcm[i] / 32768.0f;
        SecureZeroMemory(pcm.data(), size);
        auto *state = fn_whisper_init_state(ctx);
        if (!state) return 7;
        int ret = fn_whisper_full_with_state(ctx, state, params, audio.data(), int(audio.size()));
        SecureZeroMemory(audio.data(), audio.size() * sizeof(float));
        if (ret != 0) return 8;
        std::string text;
        for (int i = 0; i < fn_whisper_full_n_segments_from_state(state); ++i) {
            text += fn_whisper_full_get_segment_text_from_state(state, i);
        }
        fn_whisper_free_state(state);
        for (char &c : text) if (c == '\r' || c == '\n') c = ' ';
        std::puts(text.c_str());
        std::fflush(stdout);
        SecureZeroMemory(text.data(), text.size());
    }
    fn_whisper_free(ctx);
    return 0;
}
