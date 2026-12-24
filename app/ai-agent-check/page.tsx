import OfferPage, { offerMetadata, type Offer } from "@/components/OfferPage";
import { OFFERS } from "@/lib/site";

const offer: Offer = {
  path: "/ai-agent-check/",
  name: "AI agent safety check",
  title: "What to check before you switch on an AI agent",
  intro: "An agent that answers questions can be wrong. An agent that changes things can do damage. These are the seven questions to settle before it touches a real system.",
  price: OFFERS.check,
  amount: "5000",
  summary: "Seven things to check before an AI agent touches real systems, and a fixed-price check that answers whether yours is safe to switch on.",
  checksTitle: "The seven questions",
  checks: [
    { name: "What can it reach?", text: "List every system, file and account the agent can open. Agents often borrow a person’s access, and so can reach everything that person can." },
    { name: "What is the worst it could do with each?", text: "Reading a price list and deleting a customer are different risks. Rank them, and start with what cannot be undone." },
    { name: "Who sets the limits?", text: "A rule written in the agent’s instructions is a request. A limit has to sit outside the agent, where it cannot be talked out of it." },
    { name: "What happens when someone tries to trick it?", text: "Orders can be hidden in an email, a document or a web page that the agent reads. Try it on a copy and see whether it obeys them." },
    { name: "Which actions wait for a person?", text: "Money, access and deletion usually should. The person needs to see what will change, in plain words, before saying yes." },
    { name: "Can its work be undone?", text: "Pick three things it did and take them back. Time it. An undo that nobody has tried is a hope." },
    { name: "Would you know afterwards?", text: "There should be a record of each action, who it was for and which rule let it through, kept where the agent cannot edit it." },
  ],
  getTitle: "If you would like it done for you",
  get: [
    "A written answer your board can read: safe to switch on, or what has to change first",
    "The seven questions answered for your agent, with what was tried and what happened",
    "A one-page summary for the person who has to say yes",
  ],
  limits: "The price is fixed. The tests run on a copy, with invented data where possible, and never on live systems. A check lowers the risk and shows what is left of it. It cannot promise that nothing will ever go wrong. This is a new service with no client stories yet.",
  askTitle: "Tell us what your agent is waiting for",
  ask: "Three lines are enough: what it does, what it would touch, and who has to say yes.",
};

export const metadata = offerMetadata(offer, "What to check before you switch on an AI agent | VaultScaler");
export default function Page() { return <OfferPage offer={offer} />; }
