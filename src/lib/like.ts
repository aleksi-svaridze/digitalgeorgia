/** Finds the text anywhere in a column; "%" and "_" typed by the user are plain characters. */
export const likePattern = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;

/** Quotes a value for PostgREST's or(), where a bare comma or bracket would start another condition. */
export const quoted = (value: string) => `"${value.replace(/[\\"]/g, "\\$&")}"`;
