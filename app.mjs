import "./header/theme.mjs?v=b624e006e4fd";
import * as dialog from "./header/dialog.mjs?v=b624e006e4fd";
import "./header/github.mjs?v=b624e006e4fd";
import "./header/share.mjs?v=b624e006e4fd";
import * as dimensions from "./dimensions.mjs?v=b624e006e4fd";
import * as available from "./available-markets/available.mjs?v=b624e006e4fd";
import * as current from "./current-markets/current.mjs?v=b624e006e4fd";
import "./opacity.mjs?v=b624e006e4fd";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

