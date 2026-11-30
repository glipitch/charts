import "./header/theme.mjs?v=4827dbe36e15";
import * as dialog from "./header/dialog.mjs?v=4827dbe36e15";
import "./header/github.mjs?v=4827dbe36e15";
import "./header/share.mjs?v=4827dbe36e15";
import * as dimensions from "./dimensions.mjs?v=4827dbe36e15";
import * as available from "./available-markets/available.mjs?v=4827dbe36e15";
import * as current from "./current-markets/current.mjs?v=4827dbe36e15";
import "./opacity.mjs?v=4827dbe36e15";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

