export type DocGuide = {
  slug: string;
  title: string;
  summary: string;
  sections: Array<{ heading: string; paragraphs?: string[]; steps?: string[] }>;
};

export const docGuides: DocGuide[] = [
  {
    slug: 'getting-started',
    title: 'Getting started',
    summary: 'A quick tour from creating your account to running your first day in Everybuy.',
    sections: [
      {
        heading: 'What Everybuy does',
        paragraphs: [
          'Everybuy brings products, stock, sales, customers, expenses and reports into one workspace for your business. It is designed to follow the way you already work, including the units you use on your shelves.',
        ],
      },
      {
        heading: 'Start in three steps',
        steps: [
          'Create an account or sign in with the email and password given to you.',
          'Set up or accept an invitation to your business. A business owner can invite other team members.',
          'Add products, receive stock, and record sales as they happen.',
        ],
      },
      {
        heading: 'Web and Android',
        paragraphs: [
          'The web app is available from your browser. Android availability and release links will be added here when the official download location is ready.',
        ],
      },
    ],
  },
  {
    slug: 'products-and-units',
    title: 'Products & custom units',
    summary: 'Set up your catalogue using the names and pack sizes your business actually uses.',
    sections: [
      {
        heading: 'Create a product',
        steps: [
          'Open Inventory and choose New product.',
          'Enter the product name, brand and category, then choose its base stock unit.',
          'Add an optional larger pack type and the number of base units inside it. Save the product when the details are correct.',
        ],
      },
      {
        heading: 'Use your own units',
        paragraphs: [
          'The base stock unit can be a word that makes sense for your business, such as bottle, piece, roll or tin. If you buy or sell a larger bag, you can add a pack label and its conversion size. A product can also remain a simple single-unit product.',
        ],
      },
      {
        heading: 'Keep the catalogue tidy',
        paragraphs: [
          'Owners can maintain brands, categories and suppliers from Settings. Suppliers can then be selected when stock is received.',
        ],
      },
    ],
  },
  {
    slug: 'inventory-and-stocktakes',
    title: 'Inventory & stocktakes',
    summary: 'Keep shelf quantities clear with receipts, adjustments and physical counts.',
    sections: [
      {
        heading: 'Record stock movement',
        steps: [
          'Use Receive stock when new stock arrives and enter the product, quantity and optional supplier.',
          'Use a stock adjustment for a correction, damage or another change that is not a sale or receipt.',
          'Review Movements to see the stock ledger for receipts, sales and approved counts.',
        ],
      },
      {
        heading: 'Run a stocktake',
        steps: [
          'Open Stocktakes and start a count with a useful name.',
          'Count what is physically available for each product and enter the counted quantity.',
          'Review the differences carefully and approve the stocktake. Only an approved count changes stock balances.',
        ],
      },
    ],
  },
  {
    slug: 'sales-and-receipts',
    title: 'Sales & receipts',
    summary: 'Record sales quickly and keep a clear record of what was paid and what is owed.',
    sections: [
      {
        heading: 'Record a sale',
        steps: [
          'Open Sales and choose Record a sale.',
          'Add products and quantities, then choose Full payment or a customer sale.',
          'Select the payment method, review the total and save the sale. The returned sale record is your receipt history.',
        ],
      },
      {
        heading: 'Walk-in and customer sales',
        paragraphs: [
          'Use a walk-in sale when you do not need a customer record. Choose a customer when the sale should appear on their balance and statement.',
        ],
      },
    ],
  },
  {
    slug: 'customers-and-balances',
    title: 'Customers & balances',
    summary: 'Keep customer details together and follow up on credit and repayments.',
    sections: [
      {
        heading: 'Create a customer record',
        steps: [
          'Open Customers and add the customer name and available contact details.',
          'Choose that customer while recording a sale when the sale should be tracked against them.',
          'Open the customer to see their sales and current balance.',
        ],
      },
      {
        heading: 'Record a repayment',
        paragraphs: [
          'From the customer record, choose the repayment action, enter the amount and payment details, and save it. The customer balance updates from the recorded activity.',
        ],
      },
    ],
  },
  {
    slug: 'expenses-reports-activity',
    title: 'Expenses, reports & activity log',
    summary: 'Understand the day-to-day picture and see important changes made in the business.',
    sections: [
      {
        heading: 'Track expenses',
        paragraphs: [
          'Open Expenses to record a business expense with its category, amount and useful description. Keeping these entries current makes your records easier to review.',
        ],
      },
      {
        heading: 'Read reports',
        paragraphs: [
          'The Overview page brings together sales, receipts, customer debt, product quantities and stock information for the selected period. Use it as a summary, then open the related section for detail.',
        ],
      },
      {
        heading: 'Review the activity log',
        paragraphs: [
          'Audit shows recorded changes in the business. Filter or search the entries when you need to understand what changed and when.',
        ],
      },
    ],
  },
  {
    slug: 'team-and-settings',
    title: 'Team & settings',
    summary: 'Manage access, business details and account security in the right place.',
    sections: [
      {
        heading: 'Team access',
        paragraphs: [
          'Owners and permitted administrators can invite team members and manage the available owner, admin, manager and staff roles. The actions visible to each person depend on their role.',
        ],
      },
      {
        heading: 'Business and account settings',
        paragraphs: [
          'Business settings cover the catalogue, suppliers and shop details. Account security covers your profile, password, two-factor authentication and passkeys where enabled for your account.',
        ],
      },
      {
        heading: 'App updates',
        paragraphs: [
          'The web app updates when a new version is deployed. An official Android update location will be linked here once it is confirmed.',
        ],
      },
    ],
  },
  {
    slug: 'faq-and-troubleshooting',
    title: 'FAQ & troubleshooting',
    summary: 'Simple answers for common questions when something does not look right.',
    sections: [
      {
        heading: 'I cannot sign in',
        paragraphs: [
          'Check the email and password, then use Forgot password if needed. If your email is not verified, request a new verification email from the sign-in screen and check spam.',
        ],
      },
      {
        heading: 'My business is not showing',
        paragraphs: [
          'Sign in again and open Businesses. You may need to accept an invitation, or an owner may still need to invite you. Ask the business owner to check the invitation address.',
        ],
      },
      {
        heading: 'The quantity looks wrong',
        paragraphs: [
          'Check the product unit and recent movements first. A stocktake can help compare the recorded quantity with what is physically on the shelf; approve it only after reviewing the differences.',
        ],
      },
      {
        heading: 'I still need help',
        paragraphs: [
          'Support contact details are not published yet. Ask your Everybuy administrator for the current support channel while this page is being completed.',
        ],
      },
    ],
  },
];

export const firstDocGuide = docGuides[0];
