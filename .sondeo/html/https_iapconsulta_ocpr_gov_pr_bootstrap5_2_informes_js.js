$(function ($) {
    var id = null;
    $("#cmbxRama").change(function () {
        if (!(($(this).val()) == "0")) {
            GetEntidad($(this).val());
        }
        else {
            $("#ddlEntidad").val(0);
            GetAllEntidad();
        }
    });

    $('#tblInformesPublicos').DataTable(
           {
               "autoWidth": false,
               "columnDefs": [
                //   { "type": "date", "targets": 0 },
               //  { "width": "50%", "targets": [0] },
               //  { "className": "text-left", "targets": [0] },
               ],
               "order": [[5, "desc"]],
               "language": {
                   "sLengthMenu": "Mostrar _MENU_ registros",
                   "sZeroRecords": "No se encontraron resultados",
                   "sEmptyTable": "Ningún dato disponible en esta tabla",
                   "sInfo": "Mostrando registros del _START_ al _END_ de un total de _TOTAL_ registros",
                   "sInfoEmpty": "Mostrando registros del 0 al 0 de un total de 0 registros",
                   "sInfoFiltered": "(filtrado de un total de _MAX_ registros)",
                   "sInfoPostFix": "",
                   "sSearch": "Buscar:",
                   "sUrl": "",
                   "sInfoThousands": ",",
                   "sLoadingRecords": "Cargando...",
                   "oPaginate": {
                       "sFirst": "Primero",
                       "sLast": "Último",
                       "sNext": "Siguiente",
                       "sPrevious": "Anterior",
                   },

                   "oAria": {
                       "sSortAscending": ": Activar para ordenar la columna de manera ascendente",
                       "sSortDescending": ": Activar para ordenar la columna de manera descendente"
                   },

                   "processing": '<span><h4>CARGANDO...</h4></span><i class="dataTables_processing fa fa-spinner fa-spin fa-3x fa-fw"></i> '
               },
               "responsive": true,
               "processing": true,
               "serverSide": true,
               "searching": false,
               "pageLength": 10,
               "bLengthChange": false,
               "ajax":
                 {
                     "url": "/app/server/code/handler/InformesPublicos.ashx",
                     "contentType": "application/x-www-form-urlencoded; charset=utf-8",
                     "type": "POST",
                     "dataType": "JSON",
                     "data": function (d) {
                         d.test = true;
                         return d;
                     },
                     "dataSrc": function (json) {

                         json.draw = json.draw;
                         json.recordsTotal = json.recordsTotal;
                         json.recordsFiltered = json.recordsFiltered;
                         json.data = json.data;
                         

                         var return_data = json;
                         return return_data.data;
                     }
                 },
               "columns": [
                    {
                        "data": "NumInforme",
                        "autoWidth": true,
                        "render": function (data) {
                            if (data === null) return "";
                            return data;
                        }
                    },
                    {
                        "data": "NombreInforme",
                        "autoWidth": true,
                        "render": function (data) {
                            if (data === null) return "";
                            return data;
                        }
                    },
                     {
                         "data": "TipoInforme",
                         "autoWidth": true,
                         "render": function (data) {
                             if (data === null) return "";
                             return data;
                         }
                     },
                      {
                          "data": "Entidad",
                          "autoWidth": true,
                          "render": function (data) {
                              if (data === null) return "";
                              return data;
                          }
                      },
                       {
                           "data": "Rama",
                           "autoWidth": true,
                           "render": function (data) {
                               if (data === null) return "";
                               return data;
                           }
                       },
                   {
                       "data": "Publicacion",
                       "autoWidth": true,
                       "render": function (data) {
                           if (data === null) { return "" }
                           else {

                               var date = new Date(data);
                               var dateString;


                               dateString = ('0' + (date.getDate())).slice(-2) + '-' + ('0' + (date.getMonth() + 1)).slice(-2) + '-' + date.getFullYear();
                           };
                           return dateString;
                       }
                   },
                    {
                        "data": "Inicio",
                        "autoWidth": true,
                        "render": function (data) {
                            if (data === 'N/A') { return "N/A" }
                            else {

                                var date = new Date(data);
                                var dateString;


                                dateString = ('0' + (date.getDate())).slice(-2) + '-' + ('0' + (date.getMonth() + 1)).slice(-2) + '-' + date.getFullYear();
                            };
                            return dateString;
                        }
                    },
                    {
                        "data": "Fin",
                        "autoWidth": true,
                        "render": function (data) {
                            if (data === 'N/A') { return "N/A" }
                            else {

                                var date = new Date(data);
                                var dateString;


                                dateString = ('0' + (date.getDate())).slice(-2) + '-' + ('0' + (date.getMonth() + 1)).slice(-2) + '-' + date.getFullYear();
                            };
                            return dateString;
                        }
                    },  
                   {
                               "data": "Open",
                               "render": function (data) {
                                   return data;
                               },
                               "orderable": false
                   },
                   {

                       "data": "BookAvailable",
                       "render": function (data) {

                           return data;
                       },
                      
                       "orderable": false
                   }
                       
               ]
           });


});

$("#inputNumInforme").change(function () {
    Case("upper_case", $(this).val(), "#inputNumInforme");
});

function Case(type, str, id) {

    if ("upper_case" == type) {

        res = str.toUpperCase();
        $(id).val(res);
    }

}

function GetEntidad(id) {
    PageMethods.ReturnEntidad(id, onSucceededEntidad, onFailed);
};

function GetAllEntidad() {
    PageMethods.ReturnAllEntidad(onSucceededAllEntidad, onFailed);
};

function onSucceededEntidad(result, userContext, methodName) {
    $("#ddlEntidad").empty().append('<option selected="selected" value="0">Seleccione la entidad a la que pertenece el informe ...</option>');
    $.each(result, function () {
        $("#ddlEntidad").append($("<option></option>").val(this['EntidadId']).html(this['NombreEntidad']));
    });
};

function onSucceededAllEntidad(result, userContext, methodName) {
    $("#ddlEntidad").empty().append('<option selected="selected" value="0">Seleccione la entidad a la que pertenece el informe ...</option>');
    $.each(result, function () {
        $("#ddlEntidad").append($("<option></option>").val(this['EntidadId']).html(this['NombreEntidad']));
    });
};

function onFailed(error, userContext, methodName) {
    alert("Ha ocurrido un error!")
};

function dateSorter(a, b) { 
        var aa = a.split('/').reverse().join(),
            bb = b.split('/').reverse().join();
        return aa < bb ? -1 : (aa > bb ? 1 : 0);
}