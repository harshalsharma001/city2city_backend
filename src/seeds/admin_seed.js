/**
 * @param { import("knex").Knex } knex
 * 
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Delete all existing entries
  await knex('c2c_admin').del()
  await knex('c2c_admin').insert([
    { fullname: 'Admin', email: 'admin@city2city.com', password: '$2a$10$tdqfivMgN4IHEp966FEor.uuJnNAqZgU2FUPesGoDbY2ZMqpM4gDW' }
  ]);
};