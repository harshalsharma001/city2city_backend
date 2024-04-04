/**
 * @param { import("knex").Knex } knex
 * 
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Delete all existing entries
  await knex('c2c_static_ratings').del()
  await knex('c2c_static_ratings').insert([
    { review_title: 'Test review1', review_desc: 'Review description1', rating: '5' },
    { review_title: 'Test review2', review_desc: 'Review description2', rating: '5' },
    { review_title: 'Test review3', review_desc: 'Review description3', rating: '4.5' },
    { review_title: 'Test review4', review_desc: 'Review description4', rating: '4.0' }
  ]);
};