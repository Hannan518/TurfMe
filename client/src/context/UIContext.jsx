import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
const UIContext = createContext(null);
export function UIProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const closeDialog = useCallback(() => setDialog(null), []);
  const value = useMemo(
    () => ({ dialog, openDialog: setDialog, closeDialog }),
    [dialog, closeDialog],
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
export function useUI() {
  const value = useContext(UIContext);
  if (!value) throw new Error("useUI requires UIProvider");
  return value;
}
