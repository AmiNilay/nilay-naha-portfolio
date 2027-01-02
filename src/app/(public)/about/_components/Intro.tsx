import HtmlContent from "@/components/ui/HtmlContent";
import type { AboutData } from "./types";

export default function Intro({ data }: { data: AboutData }) {
  return (
    <div>
      <h1 className="max-w-[17ch] text-balance text-[34px] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground md:text-[42px] lg:text-[54px]">
        I build complete products and <span className="text-primary">ship them as real releases.</span>
      </h1>
      <HtmlContent
        className="rich-content prose prose-base dark:prose-invert mt-6 max-w-[65ch] text-zinc-700 dark:text-zinc-300 leading-relaxed prose-a:text-primary prose-strong:font-semibold prose-strong:text-foreground"
        html={data.bioHtml || data.bio}
      />
      {data.availability && (
        <p className="mt-6 inline-block rounded-[18px] bg-primary/10 px-4 py-2 text-sm font-semibold text-primary dark:text-primary">
          {data.availability}
        </p>
      )}
    </div>
  );
}
