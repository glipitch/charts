import "./header/theme.mjs?v=8385a0702814";
import * as dialog from "./header/dialog.mjs?v=8385a0702814";
import "./header/github.mjs?v=8385a0702814";
import "./header/share.mjs?v=8385a0702814";
import * as dimensions from "./dimensions.mjs?v=8385a0702814";
import * as available from "./available-markets/available.mjs?v=8385a0702814";
import * as current from "./current-markets/current.mjs?v=8385a0702814";
import "./opacity.mjs?v=8385a0702814";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

