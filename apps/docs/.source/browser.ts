// @ts-nocheck
import { browser } from 'fumadocs-mdx/runtime/browser';
import type * as Config from '../source.config';

const create = browser<typeof Config, import("fumadocs-mdx/runtime/types").InternalTypeConfig & {
  DocData: {
  }
}>();
const browserCollections = {
  docs: create.doc("docs", {"index.mdx": () => import("../content/docs/index.mdx?collection=docs"), "components/array-editor.mdx": () => import("../content/docs/components/array-editor.mdx?collection=docs"), "components/avatar-stack.mdx": () => import("../content/docs/components/avatar-stack.mdx?collection=docs"), "components/chat-container.mdx": () => import("../content/docs/components/chat-container.mdx?collection=docs"), "components/debugger.mdx": () => import("../content/docs/components/debugger.mdx?collection=docs"), "components/desktop-download.mdx": () => import("../content/docs/components/desktop-download.mdx?collection=docs"), "components/emoji-picker.mdx": () => import("../content/docs/components/emoji-picker.mdx?collection=docs"), "components/full-screen-code-entry.mdx": () => import("../content/docs/components/full-screen-code-entry.mdx?collection=docs"), "components/full-screen-state.mdx": () => import("../content/docs/components/full-screen-state.mdx?collection=docs"), "components/inspector.mdx": () => import("../content/docs/components/inspector.mdx?collection=docs"), "components/json-viewer.mdx": () => import("../content/docs/components/json-viewer.mdx?collection=docs"), "components/mdkit-editor.mdx": () => import("../content/docs/components/mdkit-editor.mdx?collection=docs"), "components/message-bubble.mdx": () => import("../content/docs/components/message-bubble.mdx?collection=docs"), "components/message-input.mdx": () => import("../content/docs/components/message-input.mdx?collection=docs"), "components/modal.mdx": () => import("../content/docs/components/modal.mdx?collection=docs"), "components/structured-log-viewer.mdx": () => import("../content/docs/components/structured-log-viewer.mdx?collection=docs"), "components/ui-states.mdx": () => import("../content/docs/components/ui-states.mdx?collection=docs"), }),
};
export default browserCollections;