import { useState } from "react";

export default function useSubmission(submit) {
  const [state, setState] = useState({
    pending: false,
    success: false,
    error: "",
  });
  async function onSubmit(event) {
    event.preventDefault();
    if (state.pending) return;
    const form = event.currentTarget;
    setState({ pending: true, success: false, error: "" });
    try {
      await submit(Object.fromEntries(new FormData(form)));
      form.reset();
      setState({ pending: false, success: true, error: "" });
    } catch (error) {
      setState({ pending: false, success: false, error: error.message });
    }
  }
  return { ...state, onSubmit };
}
