import { useState } from "react";
import { Button } from "@/components/ui/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import {
  cancelledUpload,
  initialUpload,
  retryUpload,
  uploadExamples,
  uploadPreviewProps,
} from "./index.preview";
import { UploadAttachment, type UploadAttachmentState } from "./react";

export const Preview = () => {
  const [state, setState] = useState<UploadAttachmentState>(initialUpload);
  return (
    <div className="mx-auto grid max-w-lg gap-4">
      <UploadAttachment
        {...uploadPreviewProps}
        locale={getLocale()}
        state={state}
        onCancel={() => setState(cancelledUpload)}
        onRetry={() => setState(retryUpload)}
      />
      <div className="flex flex-wrap gap-2">
        {uploadExamples().map((example) => (
          <Button
            key={example.key}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setState(example.state)}
          >
            {example.label}
          </Button>
        ))}
      </div>
      <p className="text-muted-foreground text-sm">
        {m.new_components_upload_help()}
      </p>
    </div>
  );
};
