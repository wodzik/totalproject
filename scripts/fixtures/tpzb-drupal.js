

(function ($) {

	Drupal.behaviors.tpzb = {
    	attach: function(context, settings) {
        //console.log("v_c_p: ", v_c_p());
        $("#edit-szerokosc-wewnetrzna-zbiornika").click(
          function() {
            set_v();
          }
        );

        $("#edit-wysokosc-wewnetrzna-zbiornika").click(
          function() {
            set_v();
          }
        );

        $("#edit-dlugosc-wewnetrzna-poldennicy").click(
          function() {
            set_v();
          }
        );

        $("#edit-ilosc-elementow-przedluzajacych-2-5m").change(
          function() {
            set_v();
          }
        );

        $("#edit-wysokosc-wypelnienia").change(
          function() {
            set_v();
          }
        );

        $("#edit-ilosc-elementow-przedluzajacych-3-0m").change(
          function() {
            set_v();
          }
        );
      set_v();
     	}
	};

  function set_v() {
    $("#v_cp").html(v_c_p() + "m³");
    $("#v_up").html(v_u_p() + "m³");
    $("#v_c25").html(format_v(v_c_u_25(), get_l_wu_25()));
    $("#v_u25").html(format_v(v_u_u_25(),get_l_wu_25()));
    $("#v_c30").html(format_v(v_c_u_30(), get_l_wu_30()));
    $("#v_u30").html(format_v(v_u_u_30(), get_l_wu_30()));
    $("#s_n_z").html(get_s_w());
    $("#w_w_z").html(get_h_w());
    $("#d_n_z").html( +get_l_wd() * 2 +  +get_l_wu_25() * 2.5 + +get_l_wu_30() * 3);

    var vcp = v_c_p();
    var vc25 = v_c_u_25() * get_l_wu_25();
    var vc30 = v_c_u_30() * get_l_wu_30();
    var vc = Number(+vcp + +vc25 + +vc30).toFixed(1);
    $("#v_c_z").html( vc );
    var vup = v_u_p();
    var vu25 = v_u_u_25() * get_l_wu_25();
    var vu30 = v_u_u_30() * get_l_wu_30();
    var vu = Number(+vup + +vu25 + +vu30).toFixed(1);
    $("#v_u_z").html( vu );
  }

  function format_v(v, n) {
    var vc = v * n;
    return vc.toFixed(1) + " m³" + " - (" + n + " x " + v + "m³)"
  }

  function zb_get_val(id, name) {
    if($(id).length) {
      var ret = parseFloat($(id).val().replace(',', '.'))
      $("input[name='"+ name +"']").val(ret);
    }
    return $("input[name='"+ name +"']").val();
  }

  function get_h() {
    return zb_get_val("#edit-wysokosc-wypelnienia", "h");
  }

  function get_s_w() {
    return zb_get_val("#edit-szerokosc-wewnetrzna-zbiornika input:checked", "s_w");
  }

  function get_h_w() {
    return zb_get_val("#edit-wysokosc-wewnetrzna-zbiornika input:checked", "h_w");
  }

  function get_l_wd() {
    return zb_get_val("#edit-dlugosc-wewnetrzna-poldennicy input:checked", "l_wd");
  }

  function get_l_wu_25() {
    return zb_get_val("#edit-ilosc-elementow-przedluzajacych-2-5m", "l_wu_25");
  }

  function get_l_wu_30() {
    return zb_get_val("#edit-ilosc-elementow-przedluzajacych-3-0m", "l_wu_30");
  }

	function v_c_p() {
    res =  2*(( +get_s_w()* +get_l_wd()-2.27)* +get_h_w()-(7.63+ +get_s_w()-4.6)*0.02-(0.1395+0.18* +get_h_w())*1.5);
    return res.toFixed(1);
	}

	function v_u_p() {
	  res = 2*(( +get_s_w()* +get_l_wd()-2.27)* +get_h_w()-(7.63+ +get_s_w()-4.6)*0.02-(0.1395+0.18* +get_h_w())*1.5-( +get_s_w()* +get_l_wd()-2.54)*( +get_h_w()- +get_h()));
    return res.toFixed(1);
	}

  function v_c_u_25() {
    //res =  +get_l_wu_25() * ( +get_s_w() * 2.5 *  +get_h_w() -0.1-(0.1395+0.18*  +get_h_w())*2)
    res = ( +get_s_w() * 2.5 *  +get_h_w() -0.1-(0.1395+0.18*  +get_h_w())*2)
    return res.toFixed(1);
  }

  function v_u_u_25() {
    //res =  +get_l_wu_25() * (( +get_s_w() * 2.5 *  +get_h_w() - 0.1 - (0.1395 + 0.18 *  +get_h_w())*2)-(  +get_s_w() * 2.5 -0.36)*(  +get_h_w() -  +get_h()))
    res =  (( +get_s_w() * 2.5 *  +get_h_w() - 0.1 - (0.1395 + 0.18 *  +get_h_w())*2)-(  +get_s_w() * 2.5 -0.36)*(  +get_h_w() -  +get_h()))
    return res.toFixed(1);
  }

  function v_c_u_30() {
    //res =  +get_l_wu_30() * ( +get_s_w() * 3 *  +get_h_w() -0.1-(0.1395+0.18*  +get_h_w())*2)
    res = ( +get_s_w() * 3 *  +get_h_w() -0.1-(0.1395+0.18*  +get_h_w())*2)
    return res.toFixed(1);
  }

  function v_u_u_30() {
    //res =  +get_l_wu_30() * ( ( +get_s_w() * 3 *  +get_h_w() - 0.1 - (0.1395 + 0.18 *  +get_h_w())*2)-(  +get_s_w() * 3 -0.36)*(  +get_h_w() -  +get_h()))
    res = ( ( +get_s_w() * 3 *  +get_h_w() - 0.1 - (0.1395 + 0.18 *  +get_h_w())*2)-(  +get_s_w() * 3 -0.36)*(  +get_h_w() -  +get_h()))
    return res.toFixed(1);
  }



}(jQuery));





