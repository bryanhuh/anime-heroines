import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";

interface CharacterResult {
  description: string;
}

function formatSpoilers(text: string): string {
  return text.replace(/~!(.+?)!~/g, (_, spoiler: string) => {
    return `<span class="spoiler">${spoiler}</span>`;
  });
}

export default function CharacterDescription({ result }: { result: CharacterResult }) {
  // Split the description into metadata (top block) and story
  const [rawMeta, ...rest] = result.description.split("\n\n");
  const story = rest.join("\n\n");

  // Split each "Key: Value" line safely
  const meta: { key: string; value: string }[] = rawMeta
    .split(/\n+/) // split by new lines
    .map((line) => {
      const [key, ...valueParts] = line.split(":");
      return {
        key: key?.trim() ?? "",
        value: valueParts.join(":").trim(),
      };
    })
    .filter((item) => item.key.length > 0 && item.value.length > 0);

  return (
    <div className="mt-4 max-w-2xl text-gray-800">
      {/* Meta block */}
      {meta.length > 0 && (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 mb-4">
          {meta.map((item, i) => (
            <div key={i} className="flex">
              <dt className="font-semibold w-32">{item.key}:</dt>
              <dd className="text-gray-700">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Story / Markdown */}
      {story && (
        <div className="prose prose-sm prose-p:leading-relaxed prose-a:text-blue-600 prose-strong:text-black">
          <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
            {formatSpoilers(story)}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
