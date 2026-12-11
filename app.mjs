import "./header/theme.mjs?v=421653384baa";
import * as dialog from "./header/dialog.mjs?v=421653384baa";
import "./header/github.mjs?v=421653384baa";
import "./header/share.mjs?v=421653384baa";
import * as dimensions from "./dimensions.mjs?v=421653384baa";
import * as available from "./available-markets/available.mjs?v=421653384baa";
import * as current from "./current-markets/current.mjs?v=421653384baa";
import "./opacity.mjs?v=421653384baa";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

