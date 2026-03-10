const express = require('express');
const NICHES = require('../config/niches');

const router = express.Router();

router.get('/', (req, res) => {
  const list = Object.entries(NICHES).map(([key, val]) => ({
    id: key,
    label: val.label,
    icon: val.icon,
    color: val.color,
  }));
  res.json(list);
});

module.exports = router;
