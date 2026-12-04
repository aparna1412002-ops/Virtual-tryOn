const fetch = require("node-fetch");

async function checkKey() {
  const response = await fetch("https://api.sendgrid.com/v3/user/account", {
    method: "GET",
    headers: {
      "Authorization": "Bearer SG_85dd789ce07e1492",
      "Content-Type": "application/json"
    }
  });

  const data = await response.json();
  console.log(data);
}

checkKey();
