/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Deletes ALL existing entries
  await knex('c2c_service_charges').del()
  await knex('c2c_service_charges').insert([
    { pay_mode: 1, flat_value: '0.0', percent_value: '0.0' }
  ]);
};
