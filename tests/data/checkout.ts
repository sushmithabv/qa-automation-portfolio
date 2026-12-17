export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const validCustomer: Customer = { firstName: 'Anna', lastName: 'Schmidt', postalCode: '07743' };

/** Required-field validation on the checkout form, one test per row. */
export const missingFieldCases: Array<{ title: string; customer: Customer; error: string }> = [
  { title: 'first name missing', customer: { ...validCustomer, firstName: '' }, error: 'Error: First Name is required' },
  { title: 'last name missing', customer: { ...validCustomer, lastName: '' }, error: 'Error: Last Name is required' },
  { title: 'postal code missing', customer: { ...validCustomer, postalCode: '' }, error: 'Error: Postal Code is required' },
];

export const PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
} as const;
