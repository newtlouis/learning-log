// Run `npm run azurite` in another terminal first.
import { QuoteStorage, defaultConfig } from "./storage.js";

const storage = new QuoteStorage(defaultConfig);
await storage.init();
await storage.upload("quote-1.pdf", Buffer.from("%PDF-1.4 demo quote"));

const link = storage.createReadLink("quote-1.pdf", 60);
console.log("Link valid for 60 seconds:\n" + link + "\n");

const ok = await fetch(link);
console.log("With the link:", ok.status);

const anonymous = await fetch(link.split("?")[0]!);
console.log("Without the signature:", anonymous.status);
