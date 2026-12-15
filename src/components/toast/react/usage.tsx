import { ToastProvider, useToast } from "@krak-stack/registry/toast/react";

const SaveButton = ({ save }: { save: () => Promise<void> }) => {
  const toast = useToast();

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await save();
          toast.add({ title: "Changes saved", type: "success" });
        } catch {
          toast.add({ title: "Could not save changes", type: "error" });
        }
      }}
    >
      Save changes
    </button>
  );
};

export const App = ({ save }: { save: () => Promise<void> }) => (
  <ToastProvider position="bottom-right">
    <SaveButton save={save} />
  </ToastProvider>
);
