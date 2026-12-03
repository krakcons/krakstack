import { loadingPreviewClass, loadingPreviewExamples } from "./index.preview";
import { Loading } from "./react";

export const Preview = () => {
  return (
    <div className={loadingPreviewClass}>
      {loadingPreviewExamples().map(({ key, frame, props }) => (
        <div key={key} className={frame}>
          <Loading {...props} />
        </div>
      ))}
    </div>
  );
};
