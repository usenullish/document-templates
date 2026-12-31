# Document templates

How to change the look and the texts of the invoice and payslip PDFs of an organization.

## The basics

A template has a type and a name. The name is unique per type. Its HTML is in its contents, one per language.

| Fact                               | Value                                                   |
| ---------------------------------- | ------------------------------------------------------- |
| Types you can customize            | `invoice`, `payslip`                                    |
| Not customizable                   | Salary certificates. They follow an official form.      |
| Languages of the default templates | `en`, `fr`, `de`, `it`                                  |
| Content                            | One complete HTML document per language, 256 KB at most |
| Syntax                             | LiquidJS with square brackets                           |
| PDF engine                         | Chromium                                                |

nullish fills the HTML with the data of the document, then Chromium prints it to PDF. The HTML must be self-contained: it can't load any other file.

### Syntax

| Write                                          | To                                                                                     |
| ---------------------------------------------- | -------------------------------------------------------------------------------------- |
| `[[ nullish.client.name ]]`                    | Print a value. It is HTML-escaped.                                                     |
| `[% if nullish.invoice.dueOn %]…[% endif %]`   | Show something only when a value is set                                                |
| `[% if … %]…[% else %]…[% endif %]`            | Choose between two texts                                                               |
| `[% unless … %]…[% endunless %]`               | Show something when a condition is false                                               |
| `[% for line in nullish.lines %]…[% endfor %]` | Repeat a block for each entry of a list                                                |
| `==`, `!=`, `and`, `or`                        | Compare and combine, inside a tag                                                      |
| `[[ nullish.qrBill \| raw ]]`                  | Print the QR-bill without escaping. In the HTML, write the pipe without the backslash. |

- Never use `{{ }}` or `{% %}`. They are not the delimiters here.
- Never write `[[` or `[%` for anything else, also not in CSS.
- Use `raw` only for `nullish.qrBill`.
- Labels such as "Invoice" are plain text in the HTML of each language. There are no translation variables.

### The CSS trap

The default templates are built with Tailwind, and the HTML contains only the classes they already use. There is no Tailwind when the PDF is printed. A new class such as `text-red-600` has no effect unless its CSS is in the file.

To change a style, add your own `<style>` with normal CSS just before `</head>`. Don't put your rules in an `@layer`: the default styles are in layers, so normal rules win over them.

## The data

Use only the variables below, with their exact names. A wrong name can make the rendering fail.

### Formats

All values are text, ready to print, in the language of the document. Don't format them again and don't calculate with them.

| Format                    | Example                      |
| ------------------------- | ---------------------------- |
| Date                      | `01.10.2026`                 |
| Amount, with its currency | `CHF 1'000.00`               |
| Negative amount           | `CHF -50.00`                 |
| Rate                      | `8.1 %`                      |
| Quantity                  | `8`, `0.333`                 |
| IBAN                      | In groups of four characters |
| Phone                     | `+41000000000`               |

A quantity is text too. Compare it with quotes: `[% if line.quantity != "1" %]`.

### Empty values

A value that can be empty is `null` or missing. Wrap it in `[% if %]`, together with its label, its separator or its `<br>`. Otherwise an empty line or a lonely comma stays in the PDF.

```html
[[ nullish.client.name ]] [% if nullish.client.careOf %]<br />c/o [[ nullish.client.careOf ]][%
endif %]
```

`country` can be empty as a whole. Check `country` before you print `country.name`. If `country` is set, `code` and `name` are set too.

### Organization, in both types

| Variable                              | Contains                                 | Format      | Can be empty   |
| ------------------------------------- | ---------------------------------------- | ----------- | -------------- |
| `nullish.organization.name`           | Name of the organization                 | text        | no             |
| `nullish.organization.careOf`         | Care of, without the "c/o"               | text        | yes            |
| `nullish.organization.address`        | Street only                              | text        | yes            |
| `nullish.organization.buildingNumber` | Building number, e.g. `131` or `7a`      | text        | yes            |
| `nullish.organization.postalCode`     | Postal code                              | text        | yes            |
| `nullish.organization.city`           | City                                     | text        | yes            |
| `nullish.organization.country`        | Country, with the two fields below       | object      | yes            |
| `nullish.organization.country.code`   | Country code, e.g. `CH`                  | two letters | with `country` |
| `nullish.organization.country.name`   | Country, in the language of the document | text        | with `country` |
| `nullish.organization.email`          | Email address                            | text        | yes            |
| `nullish.organization.phone`          | Phone number                             | phone       | yes            |
| `nullish.organization.website`        | Website address                          | URL         | yes            |

### Invoice

| Variable                             | Contains                                                            | Format                                             | Can be empty                             |
| ------------------------------------ | ------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------- |
| `nullish.organization.iban`          | Bank account chosen for the invoice. Not available in payslips.     | IBAN                                               | yes                                      |
| `nullish.organization.vatNumber`     | VAT number, e.g. `CHE-123.456.789 MWST`. Not available in payslips. | text                                               | yes, without VAT settings                |
| `nullish.client.name`                | Name of the client                                                  | text                                               | no                                       |
| `nullish.client.careOf`              | Care of, without the "c/o"                                          | text                                               | yes                                      |
| `nullish.client.address`             | Street only                                                         | text                                               | yes                                      |
| `nullish.client.buildingNumber`      | Building number                                                     | text                                               | yes                                      |
| `nullish.client.postalCode`          | Postal code                                                         | text                                               | yes                                      |
| `nullish.client.city`                | City                                                                | text                                               | yes                                      |
| `nullish.client.country`             | Country, with the two fields below                                  | object                                             | yes                                      |
| `nullish.client.country.code`        | Country code                                                        | two letters                                        | with `country`                           |
| `nullish.client.country.name`        | Country, in the language of the document                            | text                                               | with `country`                           |
| `nullish.invoice.number`             | Invoice number                                                      | text                                               | yes, for a draft                         |
| `nullish.invoice.status`             | Status                                                              | `draft`, `open`, `paid`, `uncollectible` or `void` | no                                       |
| `nullish.invoice.issueOn`            | Issue date                                                          | date                                               | no                                       |
| `nullish.invoice.dueOn`              | Due date                                                            | date                                               | yes                                      |
| `nullish.invoice.currency`           | Currency, e.g. `CHF`. The amounts already include it.               | text                                               | no                                       |
| `nullish.invoice.roundingDifference` | Difference between the sum of the lines and the subtotal            | amount                                             | yes, without difference                  |
| `nullish.invoice.subtotal`           | Total of the lines without VAT                                      | amount                                             | no                                       |
| `nullish.invoice.vat`                | VAT amount                                                          | amount                                             | yes, without VAT                         |
| `nullish.invoice.vatRate`            | VAT rate                                                            | rate                                               | yes, without VAT                         |
| `nullish.invoice.total`              | Total including VAT                                                 | amount                                             | no                                       |
| `nullish.lines`                      | Lines of the invoice                                                | list                                               | no                                       |
| `nullish.qrBill`                     | Payment part of the Swiss QR-bill                                   | SVG                                                | yes, for a draft or without bank account |

Inside `[% for line in nullish.lines %]`:

| Variable           | Contains                                    | Format               | Can be empty |
| ------------------ | ------------------------------------------- | -------------------- | ------------ |
| `line.type`        | Regular line or discount                    | `item` or `discount` | no           |
| `line.description` | Description                                 | text                 | no           |
| `line.quantity`    | Quantity                                    | quantity             | no           |
| `line.unitPrice`   | Price per unit                              | amount               | no           |
| `line.amount`      | Amount of the line, negative for a discount | amount               | no           |

### Payslip

One PDF can contain several payslips. The template repeats the whole page with `[% for payslip in nullish.payslips %]`. Keep this loop around the page. The `payslip` variables exist only inside it.

| Variable                                 | Contains                                      | Format                      | Can be empty                                        |
| ---------------------------------------- | --------------------------------------------- | --------------------------- | --------------------------------------------------- |
| `nullish.payslips`                       | Payslips to print, at least one               | list                        | no                                                  |
| `payslip.employee.firstName`             | First name                                    | text                        | no                                                  |
| `payslip.employee.lastName`              | Last name                                     | text                        | no                                                  |
| `payslip.employee.socialInsuranceNumber` | AHV number, e.g. `756.0000.0000.00`           | text                        | yes                                                 |
| `payslip.employee.careOf`                | Care of, without the "c/o"                    | text                        | yes                                                 |
| `payslip.employee.address`               | Street only                                   | text                        | yes                                                 |
| `payslip.employee.buildingNumber`        | Building number                               | text                        | yes                                                 |
| `payslip.employee.postalCode`            | Postal code                                   | text                        | no                                                  |
| `payslip.employee.city`                  | City                                          | text                        | no                                                  |
| `payslip.employee.country`               | Country, with the two fields below            | object                      | yes                                                 |
| `payslip.employee.country.code`          | Country code                                  | two letters                 | with `country`                                      |
| `payslip.employee.country.name`          | Country, in the language of the document      | text                        | with `country`                                      |
| `payslip.employee.iban`                  | Bank account the salary is paid to            | IBAN                        | yes                                                 |
| `payslip.status`                         | Status                                        | `draft`, `issued` or `paid` | no                                                  |
| `payslip.month`                          | Month, e.g. `March 2026`                      | text                        | yes, when the payslip doesn't cover the whole month |
| `payslip.startOn`                        | First day                                     | date                        | no                                                  |
| `payslip.endOn`                          | Last day                                      | date                        | no                                                  |
| `payslip.currency`                       | Currency. The amounts already include it.     | text                        | no                                                  |
| `payslip.gross`                          | Gross salary, the sum of `payslip.lines`      | amount                      | no                                                  |
| `payslip.totalDeductions`                | Sum of the deductions, negative               | amount                      | no                                                  |
| `payslip.net`                            | Gross salary minus the deductions             | amount                      | no                                                  |
| `payslip.toPay`                          | Net salary plus the other lines               | amount                      | no                                                  |
| `payslip.lines`                          | Lines that count in the gross salary          | list                        | no                                                  |
| `payslip.deductions`                     | Contributions deducted from the salary        | list                        | no                                                  |
| `payslip.otherLines`                     | Lines outside the gross salary, e.g. expenses | list                        | no, but it can have no entries                      |

Inside `[% for line in payslip.lines %]` and `[% for line in payslip.otherLines %]`:

| Variable         | Contains                              | Format   | Can be empty |
| ---------------- | ------------------------------------- | -------- | ------------ |
| `line.name`      | Name, in the language of the document | text     | no           |
| `line.quantity`  | Quantity                              | quantity | no           |
| `line.unitPrice` | Price per unit                        | amount   | no           |
| `line.amount`    | Amount, negative when it is deducted  | amount   | no           |

Inside `[% for deduction in payslip.deductions %]`:

| Variable           | Contains                                                  | Format | Can be empty            |
| ------------------ | --------------------------------------------------------- | ------ | ----------------------- |
| `deduction.name`   | Name of the contribution, in the language of the document | text   | no                      |
| `deduction.base`   | Salary the rate applies to                                | amount | yes, for a fixed amount |
| `deduction.rate`   | Rate                                                      | rate   | yes, for a fixed amount |
| `deduction.amount` | Amount deducted, negative                                 | amount | no                      |

When `payslip.month` is empty, print the dates instead:

```html
[% if payslip.month %][[ payslip.month ]][% else %][[ payslip.startOn ]] – [[ payslip.endOn ]][%
endif %]
```

## The steps

Never start from an empty page.

1. Call `list_document_templates` to see the templates the organization has.
2. Choose the start:
   - The organization has a template of this type: call `list_template_contents`, then `get_template_content` for each language.
   - It has none: ask the user for the HTML of the default nullish template, one file per language. Stop until you have it. Don't write one from memory.
3. Keep an unchanged copy of each HTML, so you can put it back.
4. Change only what the user asked for. Keep the rest of the HTML as it is.
5. Make the same change in each language, starting from the HTML of that language. Don't copy one language over another: the labels differ, and so does the position of the address.
6. Save:
   - New template: `create_document_template` with the type and a name, then `create_template_content` once per language.
   - Existing template: `update_template_content` for each language that exists, `create_template_content` for a new one.
   - Only the name changes: `update_document_template`.
7. Print a test for each language:
   - Invoice: `generate_invoice_pdf`, then `get_invoice_pdf_job` until the job is done.
   - Payslip: `generate_payslips_pdf`, then `get_payslips_pdf_job` until the job is done.
8. Make sure the test uses your template and the right language. Go through the check below, then show the PDF to the user.

Test with a document that already exists. Don't issue an invoice or a payslip only for a test. A draft invoice has no number and no QR-bill, so it can't show that the QR-bill is right.

### Example: a logo and a brand color on the invoice

This replaces the name at the top with a logo and colors the title. Add this just before `</head>`:

```html
<style>
  article > header {
    height: 7mm;
  }
  .logo {
    display: block;
    width: 45mm;
    height: 15mm;
  }
  h1 {
    color: #0f766e;
  }
</style>
```

Then find the `<header>` and replace it with this one:

```html
<header>
  <svg class="logo" viewBox="0 0 180 60" role="img" aria-label="Muster AG">
    <rect width="60" height="60" fill="#0f766e" />
    <text x="72" y="40" font-family="Arial, sans-serif" font-size="24" fill="#171717">
      Muster AG
    </text>
  </svg>
</header>
```

The SVG is a placeholder. Use the logo of the user. The fixed height of 7 mm is about the height of the original line, so the text below doesn't move. The logo can be higher than that, but it must end above the address, which starts 50 mm from the top of the page.

Repeat both changes in each language, save, and print a test. The name of the organization is still in the sender line and in the footer.

## The layout

| Part                          | Default                                                        |
| ----------------------------- | -------------------------------------------------------------- |
| Page                          | A4, 210 × 297 mm, set with `@page { size: A4; margin: 0; }`    |
| Margins                       | Padding of the `<article>`: 15 mm top, 15 mm right, 20 mm left |
| Bottom                        | 10 mm of padding in the footer                                 |
| Address                       | 50 mm from the top, 77 mm wide                                 |
| Address in German and English | 20 mm from the left                                            |
| Address in French and Italian | 15 mm from the right                                           |
| Text                          | 9 pt, line height 1.4                                          |
| Other text sizes              | 6.5, 7.5, 10, 14 and 16 pt                                     |

Keep the address where it is. It fits the window of the envelope. Move it only if the user asks.

### Sizes

In your own CSS, use `mm` for sizes and `pt` for text. The default styles use `var(--spacing)`, which is 1 mm of the page inside the `<article>`. Don't change `--spacing`: every size depends on it.

### Page breaks

- Each `<article>` starts on a new page with `break-before: page`. It is at least one page high and grows with its content.
- `break-inside: avoid` keeps a block or a table row on one page. The payslip rows have it. The invoice rows don't.
- The `@page` margin is 0 and the top padding of the `<article>` is only at its start. The payslip table therefore has a wrapper with 15 mm of vertical padding and `box-decoration-break: clone`, which repeats the padding on each page. Keep it. The invoice has no such wrapper, so look closely at its second page.

### Repeated headers

Keep the column titles in `<thead>` and the lines in `<tbody>`, and check that the titles are on each page of a long table. The name at the top and the footer appear once per document, not on each page.

### Fonts

The PDF can use only the fonts installed on the nullish server. The default is `Helvetica Neue, Helvetica, Arial, sans-serif`. Another font is replaced, unless you embed it as a `data:` URI in an `@font-face`. An embedded font counts in the 256 KB.

### Images and logo

Put an image in the HTML, as an inline `<svg>` or as a `data:` URI. SVG is often smaller. A `data:` URI in base64 is about a third larger than the file, and it counts in the 256 KB of each language.

### Not supported

Scripts, images, fonts and styles loaded from a URL are blocked and ignored. Links to local files don't work either.

## What must stay

Don't remove these parts, even if the user wants a simpler page. If the user asks for it, explain what is lost and ask again.

### Invoice

| Part            | Keep                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| QR-bill         | The block below, complete and unchanged                                                                                                    |
| VAT details     | `nullish.organization.vatNumber`, `nullish.invoice.vatRate`, `nullish.invoice.vat`, `nullish.invoice.subtotal` and `nullish.invoice.total` |
| Payment details | `nullish.organization.iban`, `nullish.invoice.dueOn`, `nullish.invoice.number` and the total                                               |
| Rounding        | `nullish.invoice.roundingDifference`. Without it, the lines don't add up to the subtotal.                                                  |

The QR-bill is the last part of the `<body>`, in its own `<article>`, so on its own page:

- It is inside `[% if nullish.qrBill %]…[% endif %]`.
- It is printed with the `raw` filter.
- It is at the bottom left of the page, over the full width: 210 mm wide and 105 mm high.
- Don't scale, move, recolor or cover it, and put nothing else on it.
- Your CSS must not reach it. Never write a rule for all `svg`, `path`, `rect` or `text` elements. Give your logo a class. Be careful with rules for `article` and `section`, since the QR-bill page uses both.

### Payslip

| Part          | Keep                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------- |
| Gross salary  | `payslip.lines` and `payslip.gross`                                                                     |
| Deductions    | Every entry of `payslip.deductions` with its name, base, rate and amount, and `payslip.totalDeductions` |
| Net salary    | `payslip.net`                                                                                           |
| Other lines   | `payslip.otherLines`. Without them, the net salary doesn't lead to the amount to pay.                   |
| Amount to pay | `payslip.toPay`                                                                                         |
| Payment       | `payslip.employee.iban`                                                                                 |

### Both

Keep the "Draft" watermark, shown when the status is `draft`. It prevents a draft from being taken for a final document.

## Check

Look at the PDF itself, not only at the HTML. If you can't open it, say so and ask the user to check these points.

| Look at                        | It must be so                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| Any document                   | No `[[`, `[%` or `null` in the text                                                        |
| Long invoice on two pages      | No row is cut, the column titles are repeated, the text doesn't touch the edge of the page |
| Long client or employee name   | It wraps inside the address and doesn't cover the title                                    |
| Long description               | It wraps, and the amounts stay on one line and aligned                                     |
| Empty optional field           | No empty line, no lonely comma or dot, no label without a value                            |
| Invoice without VAT            | No VAT line                                                                                |
| Invoice with a discount        | The negative amount is shown                                                               |
| QR-bill                        | On its own page, at the bottom, full width, complete                                       |
| Draft                          | The watermark is there. An invoice has no QR-bill.                                         |
| Payslip with a fixed deduction | The base and the rate are blank, the amount is there                                       |
| Payslip for a part of a month  | The two dates are shown                                                                    |
| Several payslips               | Each one starts on a new page                                                              |
| Logo and colors                | The logo is sharp and doesn't touch the address. The text is easy to read.                 |
| Each language                  | The labels are in the right language and the address is on the right side                  |

If the organization has no document for one of these cases, tell the user what you couldn't check.

## Ask the user

Before you start:

- **Logo**: the file, SVG if possible, and where it goes.
- **Colors**: the exact codes, e.g. `#0f766e`, and what to color.
- **Languages**: which ones they send documents in.
- **Template**: change the one they have, or create a new one next to it.

Before you replace or delete a template or a content they already use, show what will change and wait for a clear yes. This applies to `update_template_content`, `delete_template_content` and `delete_document_template`. If they are unsure, create a new template with another name and leave the old one as it is.
