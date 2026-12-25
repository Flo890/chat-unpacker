import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileArchive } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ExportSource } from "@/vars";
import { useLanguage } from "@/i18n";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
  source: ExportSource;
}

export const FileUpload = ({
  onFileUpload,
  isLoading,
  source,
}: FileUploadProps) => {
  const { t } = useLanguage();
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/zip': ['.zip'],
      'application/x-zip-compressed': ['.zip']
    },
    maxFiles: 1,
    disabled: isLoading
  });

  return (
    <div>
    <Card className="p-6">
      {source === "chatgpt" ? (
        <>
          <h3 className="text-lg font-semibold text-foreground">{t("uploadChatgptStep1")}</h3>
          <p className="mb-4 text-sm">
            {t("uploadChatgptInstructions")}{" "}
            <a href="https://chatgpt.com/#settings/DataControls" target="_blank" rel="noreferrer">
              <u>{t("uploadChatgptLink")}</u>
            </a>
          </p>
          <h3 className="text-lg font-semibold text-foreground">{t("uploadChatgptStep2")}</h3>
          <p className="mb-4 text-sm">
            {t("uploadChatgptEmailInstructions")}
          </p>
          <video src="expl_videos/chatgpt_instr_merged.mp4" width="50%" autoPlay muted loop></video>
        </>
      ) : (
        <>
          <h3 className="text-lg font-semibold text-foreground">{t("uploadInstagramStep1")}</h3>
          <p className="mb-4 text-sm">
            {t("uploadInstagramInstructions")}
          </p>
        </>
      )}
      <br />
      <h3 className="text-lg font-semibold text-foreground">
        {source === "instagram"
          ? t("uploadStepInstagram")
          : t("uploadStepChatgpt")}
      </h3>
      <p className="mb-4 text-sm">
        {source === "instagram"
          ? t("uploadPromptInstagram")
          : t("uploadPromptChatgpt")}
      </p>
   
      </Card>
    <Card className="mx-auto max-w-2xl">
      
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-lg border-2 border-dashed p-12 text-center transition-colors ${
          isDragActive 
            ? 'border-primary bg-primary/5' 
            : 'border-border bg-card hover:border-primary/50 hover:bg-muted/50'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center gap-4">
          {isLoading ? (
            <>
              <FileArchive className="h-16 w-16 animate-pulse text-primary" />
              <div>
                <p className="text-lg font-semibold text-foreground">{t("uploadLoading")}</p>
                <p className="text-sm text-muted-foreground">{t("uploadLoadingHint")}</p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-full bg-primary/10 p-4">
                <Upload className="h-12 w-12 text-primary" />
              </div>
              
              <div>
                <p className="mb-1 text-lg font-semibold text-foreground">
                  {isDragActive
                    ? t("uploadDropHere")
                    : source === "instagram"
                      ? t("uploadInstagramButton")
                      : t("uploadChatgptButton")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("uploadSelectHint")}
                </p>
              </div>
              
              <div className="mt-2 rounded-lg bg-muted px-4 py-2">
                <p className="text-xs text-muted-foreground">
                  {source === "instagram"
                    ? t("uploadSupportsInstagram")
                    : t("uploadSupportsChatgpt")}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
    </div>
  );
};
