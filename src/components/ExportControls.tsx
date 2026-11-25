import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, FileJson, Send } from "lucide-react";
import { ChatMessage } from "@/pages/Index";
import { toast } from "sonner";
import { getProlificReturnCode } from "@/vars";

interface ExportControlsProps {
  chats: ChatMessage[];
  applyMasking: (text: string) => string;
  allChatLength: number;
}

export const ExportControls = ({
  chats,
  applyMasking,
  allChatLength,
}: ExportControlsProps) => {
  const [endpointUrl, setEndpointUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const prepareExportData = () => {
    return chats.map((chat) => ({
      title: chat.title,
      messages: chat.messages.map((msg) => ({
        role: msg.role,
        content: applyMasking(msg.content),
        timestamp: msg.timestamp,
      })),
    }));
  };
  const getAllChatLength = () => {
    return allChatLength;
  };

  const handleExport = () => {
    if (chats.length === 0) {
      toast.error("No conversations selected to export");
      return;
    }

    const exportData = prepareExportData();
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chatgpt-export-filtered-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success("Export downloaded successfully");
  };

  const handleSubmit = async () => {
    if (chats.length === 0) {
      toast.error("No conversations selected to submit");
      return;
    }

    const endpointUrl = "/submit";

    setIsSubmitting(true);
    console.log("Submitting to endpoint:", endpointUrl);

    try {
      const exportData = prepareExportData();
      console.log("Export data prepared:", exportData);
      return;

      var url = new URL(window.location.href);
      var idOne = url.searchParams.get("id_one");

      const response = await fetch(endpointUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_one: idOne,
          conversations: exportData,
          timestamp: new Date().toISOString(),
          total_conversations: exportData.length,
          total_messages: exportData.reduce(
            (sum, chat) => sum + chat.messages.length,
            0,
          ),
          all_chat_length: getAllChatLength(),
        }),
      });

      const questionnaireAnswered = url.searchParams.get("q") == "f";

      const targetUrl = questionnaireAnswered
        ? "https://app.prolific.com/submissions/complete?cc=" +
          getProlificReturnCode()
        : "https://sosci.sowi.uni-mannheim.de/aiinnews/?returncall=1&id_two=" +
          idOne;

      if (response.ok) {
        window.location.href = targetUrl;
        toast.success("Data submitted successfully");
        alert("Please go to: " + targetUrl);
      } else {
        throw new Error(`Server responded with ${response.status}`);
      }
    } catch (error) {
      console.error("Error submitting data:", error);
      toast.error("Failed to submit data. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">
            Complete Submission: Transmit Data
          </h3>

          <p className="mb-4 text-sm text-muted-foreground">
            Please click here to submit the data and continue in the study.
          </p>
        </div>

        <Button
          onClick={handleSubmit}
          className="w-full"
          disabled={chats.length === 0 || isSubmitting}
          variant="secondary"
        >
          {isSubmitting ? (
            <>
              <Send className="mr-2 h-4 w-4 animate-pulse" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Submit Data
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};
