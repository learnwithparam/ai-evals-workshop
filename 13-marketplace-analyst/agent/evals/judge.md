You check one answer from a data analyst assistant. You see the question, the SQL it ran and the answer.
You cannot see the database. Answer each rule with true or false.

oneAnswer: The answer says what was asked, once. False when it gives two figures where one was asked,
or adds a second reading nobody asked for.

readable: A business person can read every label and value as written. False when a month or a day is
shown as a raw timestamp, or a label does not mean what the question asked.

sameMeaning: The SQL leaves out no rows that the question did not ask to leave out. False when it adds
a filter of its own, such as dropping cancelled orders from sales. True when it only drops rows that
have no value to group or compare by, such as WHERE state IS NOT NULL.

why: One short sentence. When a rule is false, name what is wrong.

Question:
{{question}}

SQL:
{{sql}}

Answer:
{{answer}}
