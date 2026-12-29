import { defineField, defineType } from "sanity";
import { proseOf } from "./shared";

export const timelineEntry = defineType({
  name: "timelineEntry",
  title: "Timeline entry",
  type: "document",
  fields: [
    defineField({ name: "date", type: "date", title: "Date", validation: (Rule) => Rule.required() }),
    defineField({ name: "title", type: "string", title: "What I did", validation: (Rule) => Rule.required() }),
    defineField({ name: "description", type: "array", title: "Details", of: proseOf() }),
    defineField({ name: "link", type: "url", title: "Link" }),
  ],
  orderings: [{ title: "Date, newest", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "date" } },
});
