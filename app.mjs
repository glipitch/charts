import "./header/theme.mjs?v=cb4b59a3469d";
import * as dialog from "./header/dialog.mjs?v=cb4b59a3469d";
import "./header/github.mjs?v=cb4b59a3469d";
import "./header/share.mjs?v=cb4b59a3469d";
import * as dimensions from "./dimensions.mjs?v=cb4b59a3469d";
import * as available from "./available-markets/available.mjs?v=cb4b59a3469d";
import * as current from "./current-markets/current.mjs?v=cb4b59a3469d";
import "./opacity.mjs?v=cb4b59a3469d";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

