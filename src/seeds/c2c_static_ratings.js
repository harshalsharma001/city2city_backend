/**
 * @param { import("knex").Knex } knex
 * 
 * @returns { Promise<void> } 
 */
exports.seed = async function (knex) {
  // Delete all existing entries
  await knex('c2c_static_ratings').del()
  await knex('c2c_static_ratings').insert([
    { review_title: 'Last minute booking', review_desc: 'The last-minute booking service was exceptional, surpassing all expectations. It was smooth, efficient, and perhaps even added an extra spark to your spontaneous trip. Share what made it truly excellent.', rating: '5' },
    { review_title: 'Platform experience', review_desc: "Your experience on Platform was satisfactory, meeting most of your expectations. While it wasn't outstanding, it served its purpose. Share what aspects of the platform worked well and any suggestions for refinement.", rating: '4' },
    { review_title: 'All time rating', review_desc: 'Your experience was good. It exceeded expectations in several aspects and left you feeling satisfied. Share what made it stand out and how it contributed positively to your overall experience.', rating: '4.5' },
    { review_title: 'Assistance Excellence', review_desc: 'The assistance received was exceptional and exceeded your expectations. Share what made the support outstanding and how it significantly improved your experience.', rating: '4.0' }
  ]);
};