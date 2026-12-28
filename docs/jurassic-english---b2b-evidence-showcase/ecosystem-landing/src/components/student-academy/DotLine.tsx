import { Fragment, type ReactNode } from "react";

/** The underline of a link reaches only plain text inside it. A part that is a block of its own has to take the line over, and
 * Chrome would leave out the space at its end. */
export const LINK_LINE = "[text-decoration-line:inherit] [text-decoration-thickness:inherit] [text-decoration-skip-spaces:none]";

/** Facts with a middle dot between them, such as "Level 1 · Mistwood Harbor". Where the line has to break, it breaks before a
 * dot; that dot then hangs outside the line and is cut off. So no line ends or begins with a loose dot, on any screen.
 * Stands in a block with `overflow-x-clip` (in a flex row also `min-w-0`; in an underlined link also `LINK_LINE`). */
export function DotLine({ parts }: { parts: ReactNode[] }) {
  return parts.map((part, i) => {
    const room = i < parts.length - 1 ? "mr-[0.55em]" : "";
    // One run of text with its space: the line under a link is then drawn in one stroke.
    if (i === 0) return <span key={i} className={room}>{typeof part === "string" ? `${part} ` : <>{part} </>}</span>;
    return (
      <Fragment key={i}>
        {i > 1 ? " " : null}
        <span className={`-ml-[0.55em] inline-block pl-[0.55em] -indent-[0.55em] ${LINK_LINE} ${room}`}>
          <span className={`inline-block w-[0.55em] indent-0 ${LINK_LINE}`}>·&nbsp;</span>
          {part}
        </span>
      </Fragment>
    );
  });
}
