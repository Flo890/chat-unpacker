import { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { ChatViewer } from "@/components/ChatViewer";
import { MaskingControls } from "@/components/MaskingControls";
import { ExportControls } from "@/components/ExportControls";
import { Button } from "@/components/ui/button";
import { HelpForm } from "@/components/HelpForm";
import { FileText } from "lucide-react";
import JSZip from "jszip";
import { prepareInstagramExportPayload } from "@/helpers/instagramExportHelpers";
import type { InstagramPreviewBundle } from "@/helpers/instagramExportHelpers";
import { InstagramExportViewer } from "@/components/InstagramExportViewer";
import { InstagramExportControls } from "@/components/InstagramExportControls";
import { EXPORT_SOURCE } from "@/vars";

export interface ChatMessage {
  id: string;
  title: string;
  messages: Array<{
    role: string;
    content: string;
    timestamp?: string;
  }>;
  selected: boolean;
}

const Index = () => {
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [maskedWords, setMaskedWords] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHelpVisible, setHelpvisible] = useState(false);
  const [instagramPayload, setInstagramPayload] =
    useState<InstagramPreviewBundle | null>(null);
  const [instagramMediaMasks, setInstagramMediaMasks] = useState<
    Record<string, string>
  >({});

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    try {
      // Validate file is actually a ZIP
      if (!file.name.endsWith(".zip")) {
        throw new Error("Please upload a ZIP file");
      }

      if (EXPORT_SOURCE === "instagram") {
        const bundle = await prepareInstagramExportPayload(file);
        if (Object.keys(bundle.pages).length === 0) {
          throw new Error(
            "No supported Instagram JSON files found in the ZIP. Please upload the JSON-format Instagram export.",
          );
        }
        setInstagramPayload(bundle);
        return;
      }

      setInstagramPayload(null);
      const zip = new JSZip();
      const contents = await zip.loadAsync(file).catch((err) => {
        console.error("ZIP load error:", err);
        throw new Error(
          "Invalid or corrupted ZIP file. Please re-download your ChatGPT export and try again.",
        );
      });

      const chatFiles: ChatMessage[] = [];
      let fileIndex = 0;

      console.log(
        "ZIP loaded successfully. Found",
        Object.keys(contents.files).length,
        "files",
      );

      for (const [filename, zipEntry] of Object.entries(contents.files)) {
        if (filename.endsWith(".json") && !zipEntry.dir) {
          console.log("Processing JSON file:", filename);
          const content = await zipEntry.async("string");
          try {
            const data = JSON.parse(content);

            // Helper function to extract content from various formats
            const extractContent = (node: any): string | null => {
              if (!node.message?.content) return null;

              const content = node.message.content;

              // Format 1: content.parts array (most common)
              if (
                content.parts &&
                Array.isArray(content.parts) &&
                content.parts.length > 0
              ) {
                return typeof content.parts[0] === "string"
                  ? content.parts[0]
                  : JSON.stringify(content.parts[0]);
              }

              // Format 2: content as direct string
              if (typeof content === "string") {
                return content;
              }

              // Format 3: content.text
              if (content.text && typeof content.text === "string") {
                return content.text;
              }

              // Format 4: content.content_type with text
              if (content.content_type === "text" && content.text) {
                return content.text;
              }

              return null;
            };

            // Helper function to process messages from mapping
            const processMapping = (
              mapping: any,
            ): Array<{ role: string; content: string; timestamp?: string }> => {
              if (!mapping || typeof mapping !== "object") return [];

              const messages: Array<{
                role: string;
                content: string;
                timestamp?: string;
              }> = [];

              Object.values(mapping).forEach((node: any) => {
                const content = extractContent(node);
                if (content && node.message?.author?.role) {
                  messages.push({
                    role: node.message.author.role,
                    content: content,
                    timestamp: node.message.create_time,
                  });
                }
              });

              return messages;
            };

            // Handle ChatGPT export format
            if (Array.isArray(data)) {
              // Array of conversations
              data.forEach((chat, index) => {
                const messages = chat.mapping
                  ? processMapping(chat.mapping)
                  : [];
                if (messages.length > 0) {
                  chatFiles.push({
                    id: `${fileIndex}-${index}`,
                    title:
                      chat.title ||
                      `Conversation ${fileIndex + 1}-${index + 1}`,
                    messages: messages,
                    selected: true,
                  });
                }
              });
            } else if (data.title && data.mapping) {
              // Single conversation format
              const messages = processMapping(data.mapping);
              if (messages.length > 0) {
                chatFiles.push({
                  id: `${fileIndex}`,
                  title: data.title || `Conversation ${fileIndex + 1}`,
                  messages: messages,
                  selected: true,
                });
              }
            } else if (data.messages && Array.isArray(data.messages)) {
              // Alternative format: direct messages array
              const messages = data.messages
                .filter((msg: any) => msg.role && msg.content)
                .map((msg: any) => ({
                  role: msg.role,
                  content:
                    typeof msg.content === "string"
                      ? msg.content
                      : JSON.stringify(msg.content),
                  timestamp: msg.timestamp || msg.create_time,
                }));

              if (messages.length > 0) {
                chatFiles.push({
                  id: `${fileIndex}`,
                  title: data.title || `Conversation ${fileIndex + 1}`,
                  messages: messages,
                  selected: true,
                });
              }
            }

            fileIndex++;
          } catch (error) {
            console.error(`Error parsing ${filename}:`, error);
            console.error("File content preview:", content.substring(0, 200));
          }
        }
      }

      console.log("Successfully processed", chatFiles.length, "conversations");

      if (chatFiles.length === 0) {
        throw new Error(
          "No ChatGPT conversations found in ZIP file. Please make sure you exported your data correctly from ChatGPT.",
        );
      }

      setChats(chatFiles);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      console.error("Error processing ZIP file:", errorMessage, error);

      // Show error to user
      alert(
        `Upload failed: ${errorMessage}\n\nPlease check the console for more details or contact support if the issue persists.`,
      );

      const endpointUrl = "/submit";
      var url = new URL(window.location.href);
      var idOne = url.searchParams.get("id_one");

      const response = await fetch(endpointUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_one: idOne,
          helpMessage: errorMessage,
          errorDetails: error instanceof Error ? error.stack : String(error),
          fileName: file.name,
          fileSize: file.size,
          timestamp: new Date().toISOString(),
          //   total_conversations: exportData.length,
          //  total_messages: exportData.reduce((sum, chat) => sum + chat.messages.length, 0)
        }),
      });

      if (response.ok) {
        console.log("Help data submitted.");
      } else {
        console.error(`Server responded with ${response.status}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleChat = (id: string) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === id ? { ...chat, selected: !chat.selected } : chat,
      ),
    );
  };

  const toggleAll = (selected: boolean) => {
    setChats((prev) => prev.map((chat) => ({ ...chat, selected })));
  };

  const addMaskedWord = (word: string) => {
    if (word && !maskedWords.includes(word.toLowerCase())) {
      setMaskedWords((prev) => [...prev, word.toLowerCase()]);
    }
  };

  const removeMaskedWord = (word: string) => {
    setMaskedWords((prev) => prev.filter((w) => w !== word));
  };

  const maskInstagramMedia = (path: string, reason: string) => {
    setInstagramMediaMasks((prev) => ({ ...prev, [path]: reason }));
  };

  const unmaskInstagramMedia = (path: string) => {
    setInstagramMediaMasks((prev) =>
      Object.fromEntries(
        Object.entries(prev).filter(([mediaPath]) => mediaPath !== path),
      ),
    );
  };

  const unmaskAllInstagramMedia = () => {
    setInstagramMediaMasks({});
  };

  const applyMasking = (text: string): string => {
    let masked = text;
    maskedWords.forEach((word) => {
      const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedWord, "gi");
      masked = masked.replace(regex, "█".repeat(word.length));
    });
    return masked;
  };

  const reset = () => {
    setChats([]);
    setMaskedWords([]);
    setInstagramPayload(null);
    setInstagramMediaMasks({});
  };

  const instagramFileCount = instagramPayload
    ? Object.keys(instagramPayload.pages).length
    : 0;
  const instagramRecordCount = instagramPayload
    ? Object.values(instagramPayload.pages).reduce(
        (total, page) => total + page.records.length,
        0,
      )
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {EXPORT_SOURCE === "instagram"
                  ? "Instagram Data Export"
                  : "ChatGPT Chat Submission"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {EXPORT_SOURCE === "instagram"
                  ? "Review the files included in your Instagram data export"
                  : "View, filter, and anonymize your chat history for the data donation"}
              </p>
            </div>
          </div>
          <div
            className="helpbox"
            onClick={() => {
              setHelpvisible(!isHelpVisible);
            }}
          >
            <p>Help</p>
          </div>
        </div>
      </header>

      {isHelpVisible ? <HelpForm></HelpForm> : <div></div>}

      <main
        className={`container mx-auto px-4 ${instagramPayload ? "pt-4 pb-8" : "py-8"}`}
      >
        {EXPORT_SOURCE === "instagram" && instagramPayload ? (
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">
                  Instagram export overview
                </h2>
                <p className="text-sm text-muted-foreground">
                  {instagramFileCount} files and {instagramRecordCount} sections
                  included in the preview
                </p>
              </div>
              <Button variant="outline" onClick={reset}>
                Load Different File
              </Button>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <InstagramExportViewer
                  bundle={instagramPayload}
                  applyMasking={applyMasking}
                  mediaMasks={instagramMediaMasks}
                  onMaskMedia={maskInstagramMedia}
                  onUnmaskMedia={unmaskInstagramMedia}
                />
              </div>
              <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
                <MaskingControls
                  maskedWords={maskedWords}
                  onAddWord={addMaskedWord}
                  onRemoveWord={removeMaskedWord}
                  sticky={false}
                />
                <InstagramExportControls
                  bundle={instagramPayload}
                  mediaMasks={instagramMediaMasks}
                  applyMasking={applyMasking}
                  onClearMediaMasks={unmaskAllInstagramMedia}
                />
              </div>
            </div>
          </div>
        ) : EXPORT_SOURCE === "instagram" || chats.length === 0 ? (
          <div>
            <FileUpload
              onFileUpload={handleFileUpload}
              isLoading={isLoading}
              source={EXPORT_SOURCE}
            />
            <div className="flex flex-col items-center">
              <Button
                variant="ghost"
                onClick={() => {
                  setHelpvisible(!isHelpVisible);
                }}
              >
                {EXPORT_SOURCE === "instagram"
                  ? "I need help with my Instagram data export"
                  : "I did not receive my ChatGPT export file yet"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">
                  {chats.length} conversation{chats.length !== 1 ? "s" : ""}{" "}
                  loaded
                </h2>
                <p className="text-sm text-muted-foreground">
                  {chats.filter((c) => c.selected).length} selected
                </p>
              </div>
              <Button variant="outline" onClick={reset}>
                Load Different File
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ChatViewer
                  chats={chats}
                  onToggleChat={toggleChat}
                  onToggleAll={toggleAll}
                  applyMasking={applyMasking}
                  onAddMaskedWord={addMaskedWord}
                />
              </div>

              <div className="space-y-6">
                <MaskingControls
                  maskedWords={maskedWords}
                  onAddWord={addMaskedWord}
                  onRemoveWord={removeMaskedWord}
                />

                <ExportControls
                  chats={chats.filter((c) => c.selected)}
                  allChatLength={chats.length}
                  applyMasking={applyMasking}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
