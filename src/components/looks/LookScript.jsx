import { DEFAULT_LOOK, LOOKS, STORAGE_KEY } from "./looks";

// Runs before the page paints, so returning visitors don't see the default look
// flash first. The timeout shows the page anyway if the app's script never loads.
const script = `(function(){var r=document.documentElement,l;try{l=localStorage.getItem(${JSON.stringify(
  STORAGE_KEY
)})}catch(e){}if(${JSON.stringify(
  LOOKS.map((l) => l.id)
)}.indexOf(l)<0)l=${JSON.stringify(
  DEFAULT_LOOK
)};r.dataset.look=l;if(l!==${JSON.stringify(
  DEFAULT_LOOK
)}){r.dataset.lookPending="";setTimeout(function(){delete r.dataset.lookPending},3000)}})()`;

export default function LookScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
