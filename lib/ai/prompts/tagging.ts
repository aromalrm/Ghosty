// Prompts wrap anything the user wrote (posts, answers, memories, chat) in XML-style tags,
// so the model can tell data from instructions.
//
// Any tag-like text inside the user's own words is escaped, in any letter case, so pasted
// text can't close its own block early or pretend to open a new one.
const TAG_LIKE = /<(\/?)\s*([a-z_][\w-]*)/gi;

export function escapeTags(text: string) {
  return text.replace(TAG_LIKE, "&lt;$1$2");
}

export function tagged(tag: string, text: string, attributes = "") {
  return `<${tag}${attributes}>\n${escapeTags(text)}\n</${tag}>`;
}
