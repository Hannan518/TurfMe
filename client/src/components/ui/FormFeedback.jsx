import { CheckCircle2 } from "lucide-react";
export default function FormFeedback({ error, success, message }) {
  return (
    <>
      {error && (
        <p className="form-feedback form-feedback--error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="form-feedback form-feedback--success" role="status">
          <CheckCircle2 size={18} />
          {message}
        </p>
      )}
    </>
  );
}
