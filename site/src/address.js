/** Every prop has its own page, made from its label: /done, /payment-failed. */
export const slug = (o) =>
  o.use
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
/** What the browser tab and search results say: the words people look for come first. */
export const heading = (o) =>
  `Animated 3D ${/^(QR|Wi-Fi)/.test(o.title) ? o.title : o.title.toLowerCase()} icon, free to use | Tinyprops`;
/** Opens ChatGPT with the question already written. It reads the list the build makes. */
export const GPT = `https://chatgpt.com/?q=${encodeURIComponent("Read https://tinyprops.dev/llms.txt and help me pick Tinyprops for my app. First ask me what it does.")}`;
