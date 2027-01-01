import "./header/theme.mjs?v=243a7ad1ed5b";
import * as dialog from "./header/dialog.mjs?v=243a7ad1ed5b";
import "./header/github.mjs?v=243a7ad1ed5b";
import "./header/share.mjs?v=243a7ad1ed5b";
import * as dimensions from "./dimensions.mjs?v=243a7ad1ed5b";
import * as available from "./available-markets/available.mjs?v=243a7ad1ed5b";
import * as current from "./current-markets/current.mjs?v=243a7ad1ed5b";
import "./opacity.mjs?v=243a7ad1ed5b";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

