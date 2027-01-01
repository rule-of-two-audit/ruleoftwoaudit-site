# Tester page — review branch

Sign-up mechanism: a disabled form, pending privacy review.

When approved, assets/tester-signup.js prepares a user-controlled email draft in the visitor's own email application, addressed to hello@ruleoftwoaudit.com. Only an email address and, optionally, the phone operating system are included. Nothing is sent unless the visitor sends that email.

The page currently loads no scripts, counter or third-party collector, and stores nothing in the browser. The prepared script is not linked from the page.

Before enabling: complete privacy review, publish the applicable tester privacy notice and link it beside the form, remove the disabled attributes and the pending messages, and include /assets/tester-signup.js with defer.

Assets: existing self-hosted fonts (SIL Open Font License files in /assets/fonts/) and the existing RuleOfTwo owl generated for the project. Platform names are used only to describe compatibility.
