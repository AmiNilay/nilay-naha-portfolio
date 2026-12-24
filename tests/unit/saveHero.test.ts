import { afterEach, expect, it, vi } from "vitest";
import { saveHero } from "@/app/(admin)/admin/home/_components/saveHero";
import { initialHeroForm } from "@/app/(admin)/admin/home/_components/form";

afterEach(() => vi.unstubAllGlobals());

it("sends the headline, badge and fields exactly as the editor built them", async () => {
  let sent!: FormData;
  vi.stubGlobal(
    "XMLHttpRequest",
    class {
      upload = {};
      status = 200;
      responseText = "{}";
      onload = () => {};
      open() {}
      send(data: FormData) {
        sent = data;
        this.onload();
      }
    }
  );

  await saveHero({ ...initialHeroForm, bio: "About me", showAvailability: false }, null, null, () => {});

  const accent = (text: string) => `<span class="text-zinc-400 font-medium">${text}</span>`;
  expect(sent.get("title")).toBe(`Build ${accent("clean backends")}  \n ship ${accent("real products")}`);
  expect(sent.get("badge")).toBe("Software Engineer");
  expect(sent.get("subtitle")).toBe("About me");
  expect(sent.get("removeImage")).toBe("true");
  expect(sent.get("removeResume")).toBe("true");
  expect([sent.has("bio"), sent.has("profilePic"), sent.has("resumeUrl")]).toEqual([false, false, false]);
});
