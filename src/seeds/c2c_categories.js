/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex('c2c_categories').del()
  await knex('c2c_categories').insert([
    { parent_id: 0, name: 'Furniture & Other Items', icon: 'Furniture_ico.png' },
    { parent_id: 0, name: 'Home Removal', icon: 'Home_removals_ico.png' },
    { parent_id: 0, name: 'Business to Business', icon: 'business_to_business_ico.png' }
  ]);
};
