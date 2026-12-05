import { useState, type KeyboardEvent } from "react";
import { isBlank } from "@/core/threads";

// Enter posts, Shift + Enter makes a new line. While an input method is still
// composing a character (Japanese, Chinese, accents), Enter belongs to it.
export function isSubmitKey(event: KeyboardEvent<HTMLTextAreaElement>): boolean {
  return event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
}

type Props = {
  placeholder: string;
  // The word on the button, such as "Reply".
  label: string;
  autoFocus?: boolean;
  onSubmit: (text: string) => void;
};

// A text box with a button, used for a new comment and for a reply.
export function Composer({ placeholder, label, autoFocus, onSubmit }: Props) {
  const [text, setText] = useState("");

  function submit() {
    if (isBlank(text)) return;
    onSubmit(text);
    setText("");
  }

  return (
    <div className="flex items-end gap-2 rounded-md border border-stone-300 p-1 pl-2 focus-within:border-stone-500">
      <textarea
        rows={1}
        value={text}
        placeholder={placeholder}
        aria-label={placeholder}
        autoFocus={autoFocus}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (isSubmitKey(event)) {
            event.preventDefault();
            submit();
          }
        }}
        // field-sizing-content lets the box grow with its text.
        className="field-sizing-content flex-1 resize-none self-center bg-transparent outline-none placeholder:text-stone-400"
      />
      <button
        type="button"
        onClick={submit}
        className="rounded border border-stone-300 px-1 text-[12px] text-stone-500"
      >
        {label} ↵
      </button>
    </div>
  );
}
