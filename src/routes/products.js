const express = require('express');
const { Product } = require('../database/models/Product');

const router = express.Router();

// Получение всех продуктов
router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получение продукта по ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Создание продукта
router.post('/', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Обновление продукта
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    await product.update(req.body);
    res.json(product);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удаление продукта
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    await product.destroy();
    res.json({ message: 'Продукт удален' });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;