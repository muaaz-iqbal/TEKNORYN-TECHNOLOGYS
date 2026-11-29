import { Plus } from "lucide-react";
import { faqs } from "@/lib/content";
export function FAQList({ limit }: { limit?: number }) {
  return (
    <div className="faq-list">
      {faqs.slice(0, limit).map((item) => (
        <details key={item.q}>
          <summary>
            {item.q}
            <Plus size={18} />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
