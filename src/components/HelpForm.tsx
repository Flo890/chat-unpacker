import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "react-day-picker";
import { getProlificReturnCode } from "@/vars";
import { useLanguage } from "@/i18n";

export const HelpForm = ({
  exportsource = "instagram",
}: {
  exportsource?: string;
}) => {
  const { t } = useLanguage();
  const [helpData, setName] = useState("");

  function handleChange(e) {
    setName(e.target.value);
  }

  function handleSubmit(e) {
    e.preventDefault();
    alert(name);
  }

  const handleHelpSubmit = async (e) => {
    e.preventDefault();
    const endpointUrl = "/submit";

    // setIsSubmitting(true);
    console.log("Submitting to endpoint:", endpointUrl);

    var url = new URL(window.location.href);
    var idOne = url.searchParams.get("id_one");

    const questionnaireAnswered = url.searchParams.get("q") == "f";

    const targetUrl = questionnaireAnswered
      ? "https://app.prolific.com/submissions/complete?cc=" +
        getProlificReturnCode()
      : "https://sosci.sowi.uni-mannheim.de/aiinnews/?returncall=1&id_two=" +
        idOne +
        "&id_three=hu";

    try {
      //  const exportData = prepareExportData();

      const response = await fetch(endpointUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_one: idOne,
          helpMessage: helpData,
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

      window.location.href = targetUrl;
      alert(t("continueAt", { url: targetUrl }));
    } catch (error) {
      console.error("Error submitting data:", error);
      window.location.href = targetUrl;
      alert(t("continueAt", { url: targetUrl }));
    }
  };

  return (
    <Card className="p-6">
      <CardContent style={{ backgroundColor: "lightblue" }}>
        <h3 className="text-lg font-semibold text-foreground">
          {t("helpTitle")}
        </h3>
        <p className="mb-4 text-sm">
          {exportsource === "chatgpt"
            ? t("helpChatgptDescription")
            : t("helpInstagramDescription")}
        </p>
        <p>
          <b>
            {t("helpMissingExport", {
              source: exportsource === "chatgpt" ? "ChatGPT" : "Instagram",
            })}{" "}
            <a href={window.location.href}>{window.location.href}</a>
          </b>
        </p>
        <form onSubmit={handleHelpSubmit}>
          <label>
            {t("describeIssue")}
            <textarea
              //  type="text"
              value={helpData}
              onChange={handleChange}
            />
          </label>
          <input type="submit" value={t("submitAndContinue")} />
        </form>
      </CardContent>
    </Card>
  );
};
