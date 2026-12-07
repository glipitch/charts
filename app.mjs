import "./header/theme.mjs?v=f8702f6ed390";
import * as dialog from "./header/dialog.mjs?v=f8702f6ed390";
import "./header/github.mjs?v=f8702f6ed390";
import "./header/share.mjs?v=f8702f6ed390";
import * as dimensions from "./dimensions.mjs?v=f8702f6ed390";
import * as available from "./available-markets/available.mjs?v=f8702f6ed390";
import * as current from "./current-markets/current.mjs?v=f8702f6ed390";
import "./opacity.mjs?v=f8702f6ed390";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

