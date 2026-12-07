import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import { useElementInView } from "../utils/useElementInView";

function PrivateImage({ src, alt, className, loading, decoding }) {
  const containerRef = useRef(null);
  const isInView = useElementInView(containerRef, loading === "lazy");
  const shouldLoad = loading !== "lazy" || isInView;
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";

    setImageUrl("");
    setStatus(!src ? "empty" : shouldLoad ? "loading" : "idle");

    if (!src || !shouldLoad) {
      return () => controller.abort();
    }

    api.get(src, { responseType: "blob", signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;

        objectUrl = URL.createObjectURL(data);
        setImageUrl(objectUrl);
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, shouldLoad]);

  return (
    <span ref={containerRef} className={`private-image relative flex min-h-20 items-center justify-center overflow-hidden ${className || ""}`}>
      {imageUrl && (
        <img
          src={imageUrl}
          alt={alt}
          className={`relative z-0 ${className || ""}`}
          loading={loading}
          decoding={decoding}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
      {status === "loading" && (
        <span role="status" className="private-image-status absolute inset-0 z-10 flex items-center justify-center px-2 text-center text-xs font-semibold text-muted" aria-live="polite">
          Ielādējas...
        </span>
      )}
      {status === "error" && (
        <span role="status" className="private-image-status absolute inset-0 z-10 flex items-center justify-center px-2 text-center text-xs font-semibold text-muted" aria-live="polite">
          Attēlu neizdevās ielādēt
        </span>
      )}
    </span>
  );
}

export default PrivateImage;