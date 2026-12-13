import "./header/theme.mjs?v=b4e76d84e7dc";
import * as dialog from "./header/dialog.mjs?v=b4e76d84e7dc";
import "./header/github.mjs?v=b4e76d84e7dc";
import "./header/share.mjs?v=b4e76d84e7dc";
import * as dimensions from "./dimensions.mjs?v=b4e76d84e7dc";
import * as available from "./available-markets/available.mjs?v=b4e76d84e7dc";
import * as current from "./current-markets/current.mjs?v=b4e76d84e7dc";
import "./opacity.mjs?v=b4e76d84e7dc";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

