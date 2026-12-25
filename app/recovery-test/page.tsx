import OfferPage, { offerMetadata, type Offer } from "@/components/OfferPage";
import { OFFERS } from "@/lib/site";

const offer: Offer = {
  path: "/recovery-test/",
  name: "Backup recovery test",
  title: "A backup is only a promise until you have restored it",
  intro: "The backup report says everything is fine. It means the copy was made. Whether your business can run again from that copy, and how long it would take, is a different question.",
  price: OFFERS.recovery.replace("about", "About"),
  amount: "5000",
  summary: "What a backup recovery test proves: whether your systems come back, how long it takes, how much work is lost and what to fix first.",
  checksTitle: "What a recovery test finds out",
  checks: [
    { name: "Does it come back at all?", text: "One important system is restored from its backup into a separate place, away from the live one." },
    { name: "Does it work once it is back?", text: "A restored system still has to start, let people sign in and show the right records. Someone who uses it every day says whether it does." },
    { name: "How long did it take?", text: "Timed from the decision to restore until a person can work again, including the hunt for passwords and the right person." },
    { name: "How much work would be lost?", text: "The gap between the last good copy and the moment things broke, in hours of orders, notes or bookings." },
    { name: "Would the backup survive an attack?", text: "If the same administrator account can delete both the system and its backups, an attacker with that account can too." },
    { name: "Could someone else do it?", text: "The steps are written down as they happen, so that recovery does not depend on one person answering the phone." },
  ],
  proof: {
    title: "See one done",
    text: "An invented company, six real databases, and a backup report that is all green. All six came back and let people in. Only one was whole.",
    link: "Open the demonstration",
    path: "/recovery-test/six-green-backups/",
  },
  getTitle: "What you are left with",
  get: [
    "The measured time to recover, and how much work would be lost",
    "The written steps, corrected as they were tried",
    "A short list of what to fix, with the most urgent first",
  ],
  limits: "The test covers one important system and never touches the live one. The exact price is fixed after a first call, before work starts. It is done by someone who has taken part in, and at times led, disaster recovery testing at remote sites, including ones cut off from the internet. As a service it is new, and there are no client stories yet.",
  askTitle: "Which system could you not work without?",
  ask: "Tell us that, where it runs, and when a backup of it was last restored. “Never” is a common answer and a useful one.",
};

export const metadata = offerMetadata(offer, "Backup recovery test: prove your backups work | VaultScaler");
export default function Page() { return <OfferPage offer={offer} />; }
