import { useMemo, useState } from "react";
import "./App.css";

//제가 이번 녹음 모델에 발탁되어서 너무 감사드리구요 앞으로 열심히 할 수 있도록 노력하고 행동하겠습니다

const languageOptions = [
  { value: "ko", label: "Korean (ko)" },
  { value: "en", label: "English (en)" },
  { value: "zh", label: "Chinese (zh)" },
  { value: "ja", label: "Japanese (ja)" },
  { value: "yue", label: "Cantonese (yue)" },
];

const voices = ["nabang", "food", "bob", "mr.crab"];

function App() {
  const [text, setText] = useState("안녕하세요. 테스트 문장입니다.");
  const [textLang, setTextLang] = useState("ko");
  const [promptLang, setPromptLang] = useState("ko");
  const [promptText, setPromptText] = useState("");
  const [selectedVoice, setSelectedVoice] = useState(voices[0]);
  const [refAudioPath, setRefAudioPath] = useState("ref_audio/nabang.wav");
  const [mediaType, setMediaType] = useState("wav");
  const [streamingMode, setStreamingMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [lastRequestMeta, setLastRequestMeta] = useState("");

  const payload = useMemo(
    () => ({
      text,
      text_lang: textLang,
      ref_audio_path: refAudioPath,
      prompt_lang: promptLang,
      prompt_text: promptText,
      media_type: mediaType,
      streaming_mode: streamingMode,
    }),
    [text, textLang, refAudioPath, promptLang, promptText, mediaType, streamingMode],
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLastRequestMeta("");
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl("");
    }

    setIsLoading(true);
    try {
      const response = await fetch("https://api.helloworlds.net/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let detail = "";
        try {
          const data = await response.json();
          detail = data?.message || data?.detail || JSON.stringify(data);
        } catch {
          detail = await response.text();
        }
        throw new Error(detail || `Request failed with ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setLastRequestMeta(`OK · ${mediaType.toUpperCase()} · ${Math.round(blob.size / 1024)} KB`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setText("안녕하세요. 테스트 문장입니다.");
    setTextLang("ko");
    setPromptLang("ko");
    setPromptText("");
    setSelectedVoice(voices[0]);
    setRefAudioPath("ref_audio/nabang.wav");
    setMediaType("wav");
    setStreamingMode(false);
    setError("");
    setLastRequestMeta("");
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl("");
    }
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">GPT-SoVITS / api_v2</p>
          <h1>Local TTS Console</h1>
          <p className="subtitle">
            FastAPI와 직접 붙는 로컬 테스트 UI. 서버는 `https://api.helloworlds.net/`에서 실행 중이어야 합니다.
          </p>
        </div>
        <div className="hero-card">
          <div className="hero-stat">
            <span>Endpoint</span>
            <strong>/tts</strong>
          </div>
          <div className="hero-stat">
            <span>Mode</span>
            <strong>{streamingMode ? "Streaming" : "One-shot"}</strong>
          </div>
          <div className="hero-stat">
            <span>Format</span>
            <strong>{mediaType.toUpperCase()}</strong>
          </div>
        </div>
      </header>

      <main className="layout">
        <form className="panel" onSubmit={handleSubmit}>
          <div className="panel-header">
            <h2>Request</h2>
            <button type="button" className="ghost" onClick={handleReset}>
              Reset
            </button>
          </div>

          <label>
            Text
            <textarea value={text} onChange={(event) => setText(event.target.value)} rows={5} />
            <small className="field-hint">합성할 문장을 입력합니다.</small>
          </label>

          <div className="grid">
            <label>
              Text Language
              <select value={textLang} onChange={(event) => setTextLang(event.target.value)}>
                {languageOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <small className="field-hint">텍스트의 실제 언어를 선택합니다.</small>
            </label>
            <label>
              Prompt Language
              <select value={promptLang} onChange={(event) => setPromptLang(event.target.value)}>
                {languageOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <small className="field-hint">프롬프트(참조 문장)의 언어를 선택합니다.</small>
            </label>
          </div>

          <label>
            Ref Audio Path (server path)
            <input
              value={refAudioPath}
              onChange={(event) => setRefAudioPath(event.target.value)}
              disabled
            />
            <small className="field-hint">서버에 있는 참조 오디오 경로입니다.</small>
          </label>
          <label>
            Voice
            <select
              value={selectedVoice}
              onChange={(event) => {
                const nextVoice = event.target.value;
                setSelectedVoice(nextVoice);
                setRefAudioPath(`ref_audio/${nextVoice}.wav`);
              }}
            >
              {voices.map((voice) => (
                <option key={voice} value={voice}>
                  {voice}
                </option>
              ))}
            </select>
            <small className="field-hint">사용할 목소리를 선택합니다.</small>
          </label>

          <label>
            Prompt Text
            <input value={promptText} onChange={(event) => setPromptText(event.target.value)} disabled />
            <small className="field-hint">참조 음성과 함께 쓰는 안내 문장입니다.</small>
          </label>

          <div className="grid">
            <label>
              Media Type
              <select value={mediaType} onChange={(event) => setMediaType(event.target.value)}>
                <option value="wav">WAV</option>
                <option value="ogg">OGG</option>
                <option value="aac">AAC</option>
              </select>
              <small className="field-hint">응답 오디오의 포맷입니다.</small>
            </label>
            <label className="toggle">
              Streaming Mode
              <div className="toggle-row">
                <input
                  type="checkbox"
                  checked={streamingMode}
                  onChange={(event) => setStreamingMode(event.target.checked)}
                />
                <span>{streamingMode ? "Enabled" : "Disabled"}</span>
              </div>
              <small className="field-hint">스트리밍으로 받을지 여부입니다.</small>
            </label>
          </div>

          <button type="submit" className="primary" disabled={isLoading}>
            {isLoading ? "Generating..." : "Generate Audio"}
          </button>

          {error ? <p className="error">Error: {error}</p> : null}
        </form>

        <section className="panel output">
          <div className="panel-header">
            <h2>Response</h2>
            {lastRequestMeta ? <span className="meta">{lastRequestMeta}</span> : null}
          </div>
          <div className="output-body">
            {audioUrl ? (
              <audio controls src={audioUrl} />
            ) : (
              <p className="placeholder">아직 생성된 오디오가 없습니다.</p>
            )}
          </div>
          <div className="request-preview">
            <h3>Payload</h3>
            <pre>{JSON.stringify(payload, null, 2)}</pre>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
