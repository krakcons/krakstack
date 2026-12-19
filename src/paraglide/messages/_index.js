/* eslint-disable */
import { getLocale, experimentalStaticLocale } from "../runtime.js"

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */
/** @typedef {{}} Filter_Button_Demo_TitleInputs */
/** @typedef {{}} Filter_Button_Demo_PriorityInputs */
/** @typedef {{}} Filter_Button_Demo_HighInputs */
/** @typedef {{}} Filter_Button_Demo_NormalInputs */
/** @typedef {{}} View_Button_Demo_ListInputs */
/** @typedef {{}} View_Button_Demo_GalleryInputs */
/** @typedef {{}} Button_Demo_With_LabelInputs */
/** @typedef {{}} Button_Demo_Icon_OnlyInputs */
/** @typedef {{}} View_Button_Demo_NameInputs */
/** @typedef {{}} View_Button_Demo_PriorityInputs */
/** @typedef {{}} View_Button_Demo_StatusInputs */
/** @typedef {{}} Markdown_Editor_Demo_LabelInputs */
/** @typedef {{}} Markdown_Editor_Demo_SourceInputs */
/** @typedef {{}} Markdown_Editor_Demo_PreviewInputs */
/** @typedef {{}} Markdown_Editor_Demo_ModeInputs */
/** @typedef {{}} Markdown_Editor_Demo_StandardInputs */
/** @typedef {{}} Markdown_Editor_Demo_CompactInputs */
/** @typedef {{}} Markdown_Editor_Demo_ResetInputs */
/** @typedef {{}} Markdown_Editor_Demo_First_NameInputs */
/** @typedef {{}} Markdown_Editor_Demo_DocumentInputs */
/** @typedef {{}} Agent_Example_NameInputs */
/** @typedef {{}} Agent_Example_DescriptionInputs */
/** @typedef {{}} Agent_Example_Name_RequiredInputs */
/** @typedef {{}} Agent_Example_CreateInputs */
/** @typedef {{}} Agent_Example_EditInputs */
/** @typedef {{}} Agent_Example_DeleteInputs */
/** @typedef {{}} Agent_Example_ToggleInputs */
/** @typedef {{}} Agent_Example_StatusInputs */
/** @typedef {{}} Agent_Example_ActiveInputs */
/** @typedef {{}} Agent_Example_InactiveInputs */
/** @typedef {{}} Agent_Example_LoadingInputs */
/** @typedef {{}} Agent_Example_EmptyInputs */
/** @typedef {{}} Agent_Example_Load_FailedInputs */
/** @typedef {{}} Agent_Example_Save_FailedInputs */
/** @typedef {{}} Agent_Example_Action_FailedInputs */
/** @typedef {{}} Agent_Example_RetryInputs */
/** @typedef {{}} Charts_FoodInputs */
/** @typedef {{}} Charts_TransportInputs */
/** @typedef {{}} Charts_ShoppingInputs */
/** @typedef {{}} Charts_EntertainmentInputs */
/** @typedef {{}} Charts_BillsInputs */
/** @typedef {{}} Charts_MotionInputs */
/** @typedef {{}} Charts_Motion_StandardInputs */
/** @typedef {{}} Charts_Motion_SpringInputs */
/** @typedef {{}} Charts_Motion_LiteInputs */
/** @typedef {{}} Charts_Motion_NoneInputs */
/** @typedef {{}} Charts_RerenderInputs */
/** @typedef {{}} Charts_Live_DataInputs */
/** @typedef {{}} Charts_Spending_LabelInputs */
/** @typedef {{}} Charts_Stacked_SpendingInputs */
/** @typedef {{}} Charts_Daily_TotalInputs */
/** @typedef {{}} Charts_Category_TotalInputs */
/** @typedef {{}} Permissions_Input_TitleInputs */
/** @typedef {{}} Permissions_Input_Select_AllInputs */
/** @typedef {{}} Permissions_Input_Clear_AllInputs */
/** @typedef {{}} Permissions_Input_GroupInputs */
/** @typedef {{}} Permissions_Input_ReadInputs */
/** @typedef {{}} Permissions_Input_EditInputs */
/** @typedef {{}} Permissions_Input_CreateInputs */
/** @typedef {{}} Permissions_Input_DeleteInputs */
/** @typedef {{}} Permissions_Input_ReportsInputs */
/** @typedef {{}} Permissions_Input_Read_ReportsInputs */
/** @typedef {{}} Permissions_Input_Export_ReportsInputs */
/** @typedef {{}} Permissions_Input_TeamInputs */
/** @typedef {{}} Permissions_Input_Read_TeamInputs */
/** @typedef {{}} Permissions_Input_Invite_TeamInputs */
/** @typedef {{}} Switch_AnimateInputs */
/** @typedef {{}} Switch_RectangularInputs */
/** @typedef {{}} Switch_RoundedInputs */
/** @typedef {{}} Switch_With_TextInputs */
/** @typedef {{}} Switch_Without_TextInputs */
/** @typedef {{}} Hint_Demo_LabelInputs */
/** @typedef {{}} Hint_Demo_HelpInputs */
/** @typedef {{}} Hint_Demo_TriggerInputs */
/** @typedef {{}} Hint_Demo_Icon_LabelInputs */
/** @typedef {{}} Hint_Demo_Icon_HelpInputs */
/** @typedef {{}} Hint_Demo_Icon_TriggerInputs */
/** @typedef {{}} Rich_Text_BoldInputs */
/** @typedef {{}} Rich_Text_ItalicInputs */
/** @typedef {{}} Rich_Text_UnderlineInputs */
/** @typedef {{}} Rich_Text_UndoInputs */
/** @typedef {{}} Rich_Text_RedoInputs */
/** @typedef {{}} Rich_Text_LinkInputs */
/** @typedef {{}} Rich_Text_UnlinkInputs */
/** @typedef {{}} Rich_Text_Link_UrlInputs */
/** @typedef {{}} Rich_Text_ApplyInputs */
/** @typedef {{}} Rich_Text_CancelInputs */
/** @typedef {{}} Rich_Text_VariableInputs */
/** @typedef {{}} Rich_Text_ParagraphInputs */
/** @typedef {{}} Rich_Text_HeadingInputs */
/** @typedef {{}} Rich_Text_BulletInputs */
/** @typedef {{}} Rich_Text_NumberedInputs */
/** @typedef {{}} Rich_Text_ToolbarInputs */
/** @typedef {{}} Rich_Text_InvalidInputs */
/** @typedef {{}} Rich_Text_Invalid_LinkInputs */
/** @typedef {{}} Email_Composer_ExportInputs */
/** @typedef {{}} Email_Composer_ExportingInputs */
/** @typedef {{}} Email_Composer_Export_ErrorInputs */
/** @typedef {{}} Email_Composer_Demo_LabelInputs */
/** @typedef {{}} Email_Composer_Demo_HeadingInputs */
/** @typedef {{}} Email_Composer_Demo_BodyInputs */
/** @typedef {{}} Email_Composer_Demo_PreviewInputs */
/** @typedef {{}} Email_Composer_Demo_TextInputs */
/** @typedef {{}} Email_Editor_DeprecatedInputs */
/** @typedef {{}} Page_LoadingInputs */
/** @typedef {{}} Counter_Example_TitleInputs */
/** @typedef {{}} Counter_Example_DecrementInputs */
/** @typedef {{}} Counter_Example_IncrementInputs */
/** @typedef {{}} Counter_Example_SaveInputs */
/** @typedef {{}} Counter_Example_SavingInputs */
/** @typedef {{}} Counter_Example_Save_FailedInputs */
/** @typedef {{ count: NonNullable<unknown> }} Counter_Example_SavedInputs */
/** @typedef {{}} Counter_Example_Not_SavedInputs */
/** @typedef {{}} Counter_Example_LoadingInputs */
/** @typedef {{}} Counter_Example_Read_FailedInputs */
/** @typedef {{}} Adapter_Counter_TitleInputs */
/** @typedef {{}} Adapter_Counter_MountInputs */
/** @typedef {{}} Adapter_Counter_UnmountInputs */
/** @typedef {{}} Adapter_Counter_Inspect_SolidInputs */
/** @typedef {{}} Adapter_Table_TitleInputs */
/** @typedef {{}} Adapter_Table_Virtual_DemoInputs */
/** @typedef {{}} Adapter_Table_SearchInputs */
/** @typedef {{}} Adapter_Table_EmptyInputs */
/** @typedef {{}} Adapter_Table_ProjectInputs */
/** @typedef {{}} Adapter_Table_SummaryInputs */
/** @typedef {{}} Adapter_Table_StatusInputs */
/** @typedef {{}} Adapter_Table_OwnerInputs */
/** @typedef {{}} Adapter_Table_CategoryInputs */
/** @typedef {{}} Adapter_Table_UpdatedInputs */
/** @typedef {{}} Adapter_Table_OpenInputs */
/** @typedef {{}} Adapter_Table_EditInputs */
/** @typedef {{}} Adapter_Table_ArchiveInputs */
/** @typedef {{}} Adapter_Table_BacklogInputs */
/** @typedef {{}} Adapter_Table_In_ProgressInputs */
/** @typedef {{}} Adapter_Table_ReviewInputs */
/** @typedef {{}} Adapter_Table_FiltersInputs */
/** @typedef {{}} Adapter_Table_ContainsInputs */
/** @typedef {{}} Adapter_Table_EqualsInputs */
/** @typedef {{}} Adapter_Table_Starts_WithInputs */
/** @typedef {{}} Adapter_Table_Ends_WithInputs */
/** @typedef {{}} Adapter_Table_MinInputs */
/** @typedef {{}} Adapter_Table_MaxInputs */
/** @typedef {{}} Adapter_Table_AnyInputs */
/** @typedef {{}} Adapter_Table_SortInputs */
/** @typedef {{}} Adapter_Table_Clear_SortInputs */
/** @typedef {{}} Adapter_Table_ColumnsInputs */
/** @typedef {{}} Adapter_Table_Group_ByInputs */
/** @typedef {{}} Adapter_Table_ViewInputs */
/** @typedef {{}} Adapter_Table_GridInputs */
/** @typedef {{}} Adapter_Table_GalleryInputs */
/** @typedef {{}} Adapter_Table_ExportInputs */
/** @typedef {{}} Adapter_Table_Empty_GroupInputs */
/** @typedef {{}} Adapter_Table_Select_PageInputs */
/** @typedef {{}} Adapter_Table_Move_UpInputs */
/** @typedef {{}} Adapter_Table_Move_DownInputs */
/** @typedef {{}} Adapter_Table_Move_ToInputs */
/** @typedef {{}} Adapter_Table_ScoreInputs */
/** @typedef {{}} Adapter_Table_ActionsInputs */
/** @typedef {{}} Adapter_Table_SelectInputs */
/** @typedef {{}} Adapter_Table_PaginationInputs */
/** @typedef {{}} Adapter_Table_PreviousInputs */
/** @typedef {{}} Adapter_Table_NextInputs */
/** @typedef {{}} Adapter_Crud_TitleInputs */
/** @typedef {{}} Adapter_Crud_DescriptionInputs */
/** @typedef {{}} Adapter_Crud_DevtoolsInputs */
/** @typedef {{}} Adapter_Crud_Inspect_NativeInputs */
/** @typedef {{}} Adapter_Crud_Inspect_ReactInputs */
/** @typedef {{}} Adapter_Crud_NameInputs */
/** @typedef {{}} Adapter_Crud_SaveInputs */
/** @typedef {{}} Adapter_Crud_RemoveInputs */
/** @typedef {{}} Adapter_Crud_CompleteInputs */
/** @typedef {{}} Adapter_Crud_ReopenInputs */
/** @typedef {{}} Adapter_Crud_LoadingInputs */
/** @typedef {{}} Adapter_Crud_EmptyInputs */
/** @typedef {{}} Adapter_Crud_FailedInputs */
/** @typedef {{}} Adapter_Crud_InvalidInputs */
/** @typedef {{}} Email_Editor_Demo_LocaleInputs */
/** @typedef {{}} Email_Editor_Demo_HelpInputs */
/** @typedef {{}} Email_Editor_Demo_Rich_LabelInputs */
/** @typedef {{}} Email_Editor_Demo_Rich_HelpInputs */
/** @typedef {{ appName: NonNullable<unknown> }} Email_Editor_Demo_SubjectInputs */
/** @typedef {{}} Email_Editor_Demo_PreheaderInputs */
/** @typedef {{}} Email_Editor_Demo_HeadingInputs */
/** @typedef {{}} Email_Editor_Demo_GreetingInputs */
/** @typedef {{}} Email_Editor_Demo_BodyInputs */
/** @typedef {{}} Email_Editor_Demo_Body_EndInputs */
/** @typedef {{}} Email_Editor_Demo_FooterInputs */
/** @typedef {{}} Email_Editor_Demo_ActionInputs */
/** @typedef {{}} Email_Editor_Demo_Brand_VariableInputs */
/** @typedef {{}} Email_Editor_Demo_User_VariableInputs */
/** @typedef {{}} Email_Editor_Demo_Code_VariableInputs */
/** @typedef {{}} Email_Editor_Demo_Url_VariableInputs */
/** @typedef {{}} Email_Editor_Demo_Preview_LoadingInputs */
/** @typedef {{}} Email_Editor_Demo_Preview_ErrorInputs */
/** @typedef {{}} Email_Editor_Demo_DeliveryInputs */
/** @typedef {{}} Email_Editor_Demo_TextInputs */
/** @typedef {{}} Email_Editor_Demo_Subject_LabelInputs */
/** @typedef {{}} Email_Editor_Demo_Preheader_LabelInputs */
/** @typedef {{}} Email_Editor_Demo_DataInputs */
/** @typedef {{}} Time_Picker_Demo_LabelInputs */
/** @typedef {{}} Time_Picker_Demo_HelpInputs */
/** @typedef {{}} Time_Picker_Demo_24_HourInputs */
/** @typedef {{}} Date_Picker_Demo_LabelInputs */
/** @typedef {{}} Date_Picker_Demo_HelpInputs */
/** @typedef {{}} Custom_Select_Demo_LabelInputs */
/** @typedef {{}} Custom_Select_Demo_HelpInputs */
/** @typedef {{}} Custom_Select_Demo_WomanInputs */
/** @typedef {{}} Custom_Select_Demo_ManInputs */
/** @typedef {{}} Custom_Select_Demo_NonbinaryInputs */
/** @typedef {{}} Custom_Select_Demo_OtherInputs */
/** @typedef {{}} Custom_Select_Demo_Custom_LabelInputs */
/** @typedef {{}} Custom_Select_Demo_UndisclosedInputs */
/** @typedef {{}} Toast_Demo_SuccessInputs */
/** @typedef {{}} Toast_Demo_SavedInputs */
/** @typedef {{}} Toast_Demo_InfoInputs */
/** @typedef {{}} Toast_Demo_Info_TitleInputs */
/** @typedef {{}} Toast_Demo_WarningInputs */
/** @typedef {{}} Toast_Demo_Warning_TitleInputs */
/** @typedef {{}} Toast_Demo_ErrorInputs */
/** @typedef {{}} Toast_Demo_Error_TitleInputs */
/** @typedef {{}} Toast_Demo_DescriptionInputs */
/** @typedef {{}} Toast_Demo_ActionInputs */
/** @typedef {{}} Toast_Demo_Action_TitleInputs */
/** @typedef {{}} Toast_Demo_UndoInputs */
/** @typedef {{}} Toast_Demo_RestoredInputs */
/** @typedef {{}} Toast_Demo_LoadingInputs */
/** @typedef {{}} Toast_Demo_Loading_TitleInputs */
/** @typedef {{}} Toast_Demo_CompleteInputs */
/** @typedef {{}} Toast_Demo_Complete_TitleInputs */
/** @typedef {{}} Toast_Demo_ClearInputs */
/** @typedef {{}} Toast_Demo_HelpInputs */
/** @typedef {{}} Toast_Demo_PositionInputs */
/** @typedef {{}} Toast_Demo_Top_LeftInputs */
/** @typedef {{}} Toast_Demo_Top_CenterInputs */
/** @typedef {{}} Toast_Demo_Top_RightInputs */
/** @typedef {{}} Toast_Demo_Bottom_LeftInputs */
/** @typedef {{}} Toast_Demo_Bottom_CenterInputs */
/** @typedef {{}} Toast_Demo_Bottom_RightInputs */
/** @typedef {{}} Cron_Example_HourlyInputs */
/** @typedef {{}} Cron_Example_DailyInputs */
/** @typedef {{}} Cron_Example_WeekdaysInputs */
/** @typedef {{}} Cron_Examples_HelpInputs */
/** @typedef {{}} New_Components_TimezoneInputs */
/** @typedef {{}} New_Components_Timezone_HelpInputs */
/** @typedef {{}} New_Components_CropInputs */
/** @typedef {{}} New_Components_Crop_ResultInputs */
/** @typedef {{}} Interactions_Reorder_HelpInputs */
/** @typedef {{}} Interactions_Simulate_FailureInputs */
/** @typedef {{}} Interactions_Run_ActionInputs */
/** @typedef {{}} Interactions_Local_OnlyInputs */
/** @typedef {{}} Support_Preview_SuccessInputs */
/** @typedef {{}} Support_Preview_Load_FailedInputs */
/** @typedef {{}} Button_Preview_PrimaryInputs */
/** @typedef {{}} Button_Preview_OutlineInputs */
/** @typedef {{}} Button_Preview_GhostInputs */
/** @typedef {{}} Button_Preview_DestructiveInputs */
/** @typedef {{}} Button_Preview_Native_PlatformInputs */
/** @typedef {{}} Button_Preview_Native_NoteInputs */
/** @typedef {{}} Button_Preview_Native_Package_OnlyInputs */
/** @typedef {{}} Button_Preview_DisabledInputs */
/** @typedef {{}} Button_Preview_Load_FailedInputs */
/** @typedef {{}} Dialog_Preview_OpenInputs */
/** @typedef {{}} Dialog_Preview_CloseInputs */
/** @typedef {{}} Dialog_Preview_TitleInputs */
/** @typedef {{}} Dialog_Preview_DescriptionInputs */
/** @typedef {{}} Dialog_Preview_Load_FailedInputs */
/** @typedef {{}} Field_Preview_EmailInputs */
/** @typedef {{}} Field_Preview_MessageInputs */
/** @typedef {{}} Field_Preview_DescriptionInputs */
/** @typedef {{}} Field_Preview_Load_FailedInputs */
/** @typedef {{}} Support_Preview_Local_OnlyInputs */
/** @typedef {{}} Support_FeedbackInputs */
/** @typedef {{}} Support_Invalid_MessageInputs */
/** @typedef {{}} Support_Invalid_Reply_EmailInputs */
/** @typedef {{}} Interactions_Delete_ExampleInputs */
/** @typedef {{}} Interactions_Delete_TitleInputs */
/** @typedef {{}} Interactions_Delete_DescriptionInputs */
/** @typedef {{}} Interactions_Deleted_ExampleInputs */
/** @typedef {{}} Interactions_Project_NameInputs */
/** @typedef {{}} Interactions_Edit_HelpInputs */
/** @typedef {{}} Interactions_Save_LocallyInputs */
/** @typedef {{}} Interactions_Try_LeavingInputs */
/** @typedef {{}} Interactions_UnsavedInputs */
/** @typedef {{}} Interactions_SavedInputs */
/** @typedef {{}} Interactions_Guard_HelpInputs */
/** @typedef {{}} Interactions_Toggle_ContentInputs */
/** @typedef {{}} Interactions_Presence_ContentInputs */
/** @typedef {{}} Interactions_Motion_HelpInputs */
/** @typedef {{}} Interactions_Resize_ContentInputs */
/** @typedef {{}} Interactions_Height_SummaryInputs */
/** @typedef {{}} Interactions_Height_DetailsInputs */
/** @typedef {{}} Interactions_Add_ItemInputs */
/** @typedef {{}} Interactions_Reverse_ItemsInputs */
/** @typedef {{}} Interactions_Example_ListInputs */
/** @typedef {{ count: NonNullable<unknown> }} Interactions_ItemInputs */
/** @typedef {{ count: NonNullable<unknown> }} Interactions_Remove_ItemInputs */
/** @typedef {{}} Interactions_RemoveInputs */
/** @typedef {{}} Interactions_Example_TotalInputs */
/** @typedef {{}} Interactions_IncreaseInputs */
/** @typedef {{}} Interactions_ResetInputs */
/** @typedef {{}} Registry_Docs_PreviewInputs */
/** @typedef {{}} Registry_Docs_InstallationInputs */
/** @typedef {{}} Registry_Docs_PlatformInputs */
/** @typedef {{}} Registry_Docs_Platform_ReactInputs */
/** @typedef {{}} Registry_Docs_Platform_HtmlInputs */
/** @typedef {{}} Registry_Docs_UsageInputs */
/** @typedef {{}} Registry_Docs_Install_PackageInputs */
/** @typedef {{}} Registry_Docs_Install_CommandInputs */
/** @typedef {{}} Registry_Docs_Install_Source_OnlyInputs */
/** @typedef {{}} Registry_Docs_Install_ConfigureInputs */
/** @typedef {{}} Registry_Docs_Install_WorkspaceInputs */
/** @typedef {{}} Registry_Docs_DependenciesInputs */
/** @typedef {{}} Registry_Docs_Service_DependenciesInputs */
/** @typedef {{}} Registry_Docs_Conditional_Service_DependenciesInputs */
/** @typedef {{}} Registry_Docs_External_PrimitivesInputs */
/** @typedef {{}} Registry_Docs_S3_Endpoint_ConditionInputs */
/** @typedef {{}} Registry_Docs_Asset_Workflows_ConditionInputs */
/** @typedef {{}} Registry_Docs_Asset_Scanning_ConditionInputs */
/** @typedef {{}} Registry_Docs_Event_Storage_ConditionInputs */
/** @typedef {{}} Registry_Docs_Event_Subscribers_ConditionInputs */
/** @typedef {{}} Registry_Docs_Notification_Delivery_ConditionInputs */
/** @typedef {{}} Registry_Docs_Notification_Reminders_ConditionInputs */
/** @typedef {{}} Registry_Docs_PackagesInputs */
/** @typedef {{}} Registry_Docs_Dev_DependenciesInputs */
/** @typedef {{}} Registry_Docs_Registry_DependenciesInputs */
/** @typedef {{}} Registry_Docs_Dependencies_DescriptionInputs */
/** @typedef {{}} New_Components_Switcher_HelpInputs */
/** @typedef {{}} New_Components_LearningInputs */
/** @typedef {{}} New_Components_Learning_DescriptionInputs */
/** @typedef {{}} New_Components_CoursesInputs */
/** @typedef {{}} New_Components_Courses_DescriptionInputs */
/** @typedef {{}} New_Components_SimulatorInputs */
/** @typedef {{}} New_Components_Example_KeyInputs */
/** @typedef {{}} New_Components_Example_UrlInputs */
/** @typedef {{}} Copy_Button_Preview_Install_CommandInputs */
/** @typedef {{}} Copy_Button_Preview_DefaultInputs */
/** @typedef {{}} Copy_Button_Preview_SmallInputs */
/** @typedef {{}} Copy_Button_Preview_LargeInputs */
/** @typedef {{}} New_Components_Example_Contact_EmailInputs */
/** @typedef {{}} New_Components_Disabled_KeyInputs */
/** @typedef {{}} New_Components_Secret_HelpInputs */
/** @typedef {{}} New_Components_RecipientsInputs */
/** @typedef {{ count: NonNullable<unknown>, duplicates: NonNullable<unknown> }} New_Components_List_SummaryInputs */
/** @typedef {{}} New_Components_List_HelpInputs */
/** @typedef {{}} New_Components_EmailInputs */
/** @typedef {{}} New_Components_Email_DescriptionInputs */
/** @typedef {{}} New_Components_MessageInputs */
/** @typedef {{}} New_Components_Message_DescriptionInputs */
/** @typedef {{}} New_Components_Primary_ChannelInputs */
/** @typedef {{}} New_Components_ChannelsInputs */
/** @typedef {{}} New_Components_Upload_ProgressInputs */
/** @typedef {{}} New_Components_Upload_ScanningInputs */
/** @typedef {{}} New_Components_Upload_Scanning_MalwareInputs */
/** @typedef {{}} New_Components_Upload_ProcessingInputs */
/** @typedef {{}} New_Components_Upload_DoneInputs */
/** @typedef {{}} New_Components_Upload_ErrorInputs */
/** @typedef {{}} New_Components_Upload_FailureInputs */
/** @typedef {{}} New_Components_Upload_HelpInputs */
/** @typedef {{}} Notification_Menu_Preview_TitleInputs */
/** @typedef {{}} Notification_Menu_Preview_DescriptionInputs */
/** @typedef {{}} Notification_Menu_Preview_ResetInputs */
/** @typedef {{}} Notification_Menu_Preview_Course_TitleInputs */
/** @typedef {{}} Notification_Menu_Preview_Course_DescriptionInputs */
/** @typedef {{}} Notification_Menu_Preview_Collection_TitleInputs */
/** @typedef {{}} Notification_Menu_Preview_Collection_DescriptionInputs */
/** @typedef {{}} Notification_Menu_Preview_Export_TitleInputs */
/** @typedef {{}} Notification_Menu_Preview_Reminder_TitleInputs */
/** @typedef {{}} Notification_Menu_Preview_Reminder_DescriptionInputs */
/** @typedef {{}} Notification_Menu_Preview_Completion_TitleInputs */
/** @typedef {{}} Notification_Menu_Preview_Completion_DescriptionInputs */
/** @typedef {{}} Notification_Menu_Preview_Export_DescriptionInputs */
/** @typedef {{}} Map_Picker_Preview_TitleInputs */
/** @typedef {{}} Map_Picker_Preview_DescriptionInputs */
/** @typedef {{}} Map_Menu_Preview_PointInputs */
/** @typedef {{ place: NonNullable<unknown> }} Map_Menu_Preview_Selected_PointInputs */
/** @typedef {{}} Map_Menu_Preview_Inline_TitleInputs */
/** @typedef {{}} Map_Menu_Preview_Inline_DescriptionInputs */
/** @typedef {{}} Map_Picker_Preview_KeyInputs */
/** @typedef {{}} Map_Picker_Preview_Key_PlaceholderInputs */
/** @typedef {{}} Map_Picker_Preview_OpenInputs */
/** @typedef {{ place: NonNullable<unknown>, distance: NonNullable<unknown> }} Map_Picker_Preview_SelectedInputs */
/** @typedef {{}} Stepper_Preview_TitleInputs */
/** @typedef {{}} Stepper_Preview_DescriptionInputs */
/** @typedef {{}} Stepper_Preview_ConnectInputs */
/** @typedef {{}} Stepper_Preview_ConfigureInputs */
/** @typedef {{}} Stepper_Preview_VerifyInputs */
/** @typedef {{}} Stepper_Preview_ContentInputs */
/** @typedef {{}} Stepper_Preview_PreviousInputs */
/** @typedef {{}} Stepper_Preview_ContinueInputs */
/** @typedef {{}} Stepper_Preview_RestartInputs */
/** @typedef {{}} Stepper_Example_DetailsInputs */
/** @typedef {{}} Stepper_Example_ReviewInputs */
/** @typedef {{}} Stepper_Example_DoneInputs */
/** @typedef {{}} Stepper_Example_Form_TitleInputs */
/** @typedef {{}} Stepper_Example_Form_DescriptionInputs */
/** @typedef {{}} Stepper_Example_NameInputs */
/** @typedef {{}} Stepper_Example_ConfirmInputs */
/** @typedef {{}} Stepper_Example_FinishedInputs */
/** @typedef {{}} Stepper_Example_Vertical_TitleInputs */
/** @typedef {{}} Stepper_Example_Vertical_DescriptionInputs */
/** @typedef {{}} Stepper_Example_ConnectedInputs */
/** @typedef {{}} Stepper_Example_AttentionInputs */
/** @typedef {{}} Stepper_Example_WaitingInputs */
/** @typedef {{}} Notifications_Staff_TitleInputs */
/** @typedef {{}} Notifications_Staff_DescriptionInputs */
/** @typedef {{}} Notifications_Staff_SourceInputs */
/** @typedef {{}} Notifications_Staff_AllInputs */
/** @typedef {{}} Notifications_Staff_ContactsInputs */
/** @typedef {{}} Notifications_Staff_EngineInputs */
/** @typedef {{}} Notifications_Staff_AccountInputs */
/** @typedef {{}} Notifications_Staff_OrganizationInputs */
/** @typedef {{}} Notifications_Staff_WorkspaceInputs */
/** @typedef {{}} Notifications_Staff_TemplateInputs */
/** @typedef {{}} Notifications_Staff_TransactionalInputs */
/** @typedef {{}} Notifications_Staff_NotificationInputs */
/** @typedef {{}} Notifications_Staff_MarketingInputs */
/** @typedef {{}} Notifications_Staff_EventInputs */
/** @typedef {{}} Notifications_Staff_ReferencesInputs */
/** @typedef {{}} Notifications_Staff_Feedback_NoticeInputs */
/** @typedef {{}} Notifications_Staff_Feedback_CoveredInputs */
/** @typedef {{}} Notifications_Staff_Feedback_UnavailableInputs */
/** @typedef {{}} Kraksend_Ops_Contact_HistoryInputs */
/** @typedef {{}} Kraksend_Ops_SourceInputs */
/** @typedef {{}} Kraksend_Ops_Notice_VersionInputs */
/** @typedef {{}} Kraksend_Ops_LocaleInputs */
/** @typedef {{}} Kraksend_Ops_TitleInputs */
/** @typedef {{}} Kraksend_Ops_DescriptionInputs */
/** @typedef {{}} Kraksend_Ops_OverviewInputs */
/** @typedef {{}} Kraksend_Ops_ActivityInputs */
/** @typedef {{}} Kraksend_Ops_FeedbackInputs */
/** @typedef {{}} Kraksend_Ops_SuppressionsInputs */
/** @typedef {{}} Kraksend_Ops_AuditInputs */
/** @typedef {{}} Kraksend_Ops_RecipientsInputs */
/** @typedef {{}} Kraksend_Ops_RefreshInputs */
/** @typedef {{}} Kraksend_Ops_EmptyInputs */
/** @typedef {{}} Kraksend_Ops_SearchInputs */
/** @typedef {{}} Kraksend_Ops_SinceInputs */
/** @typedef {{}} Kraksend_Ops_UntilInputs */
/** @typedef {{}} Kraksend_Ops_ApplyInputs */
/** @typedef {{}} Kraksend_Ops_AllInputs */
/** @typedef {{}} Kraksend_Ops_TotalInputs */
/** @typedef {{}} Kraksend_Ops_QueuedInputs */
/** @typedef {{}} Kraksend_Ops_ProcessingInputs */
/** @typedef {{}} Kraksend_Ops_RetryingInputs */
/** @typedef {{}} Kraksend_Ops_Soft_BouncedInputs */
/** @typedef {{}} Kraksend_Ops_Pending_FeedbackInputs */
/** @typedef {{}} Kraksend_Ops_Active_SuppressionsInputs */
/** @typedef {{}} Kraksend_Ops_BouncesInputs */
/** @typedef {{}} Kraksend_Ops_CampaignInputs */
/** @typedef {{}} Kraksend_Ops_Campaign_IdInputs */
/** @typedef {{}} Kraksend_Ops_ProviderInputs */
/** @typedef {{}} Kraksend_Ops_Provider_Message_IdInputs */
/** @typedef {{}} Kraksend_Ops_AttemptsInputs */
/** @typedef {{}} Kraksend_Ops_CreatedInputs */
/** @typedef {{}} Kraksend_Ops_ScheduledInputs */
/** @typedef {{}} Kraksend_Ops_UpdatedInputs */
/** @typedef {{}} Kraksend_Ops_ReasonInputs */
/** @typedef {{}} Kraksend_Ops_InspectInputs */
/** @typedef {{}} Kraksend_Ops_CorrelationInputs */
/** @typedef {{}} Kraksend_Ops_PendingInputs */
/** @typedef {{}} Kraksend_Ops_AppliedInputs */
/** @typedef {{}} Kraksend_Ops_OccurredInputs */
/** @typedef {{}} Kraksend_Ops_ReceivedInputs */
/** @typedef {{}} Kraksend_Ops_CheckedInputs */
/** @typedef {{}} Kraksend_Ops_Event_IdInputs */
/** @typedef {{}} Kraksend_Ops_Delivery_IdInputs */
/** @typedef {{}} Kraksend_Ops_Contact_IdInputs */
/** @typedef {{}} Kraksend_Ops_Add_SuppressionInputs */
/** @typedef {{}} Kraksend_Ops_Remove_SuppressionInputs */
/** @typedef {{}} Kraksend_Ops_Suppression_WarningInputs */
/** @typedef {{}} Kraksend_Ops_ConfirmInputs */
/** @typedef {{}} Kraksend_Ops_ActiveInputs */
/** @typedef {{}} Kraksend_Ops_ExpiredInputs */
/** @typedef {{}} Kraksend_Ops_ExpiresInputs */
/** @typedef {{}} Kraksend_Ops_NeverInputs */
/** @typedef {{}} Kraksend_Ops_PurposeInputs */
/** @typedef {{}} Kraksend_Ops_ActorInputs */
/** @typedef {{}} Kraksend_Ops_ActionInputs */
/** @typedef {{}} Kraksend_Ops_AddInputs */
/** @typedef {{}} Kraksend_Ops_RemoveInputs */
/** @typedef {{}} Kraksend_Ops_Previous_ReasonInputs */
/** @typedef {{}} Kraksend_Ops_Request_IdInputs */
/** @typedef {{}} Kraksend_Ops_Recipients_HintInputs */
/** @typedef {{}} Kraksend_Ops_GenerationInputs */
/** @typedef {{}} Kraksend_Ops_OutcomeInputs */
/** @typedef {{}} Kraksend_Ops_StartedInputs */
/** @typedef {{}} Kraksend_Ops_CompletedInputs */
/** @typedef {{}} Kraksend_Ops_IdInputs */
/** @typedef {{}} Kraksend_Ops_Outcome_RetryInputs */
/** @typedef {{}} Kraksend_Ops_Outcome_PermanentInputs */
/** @typedef {{}} Kraksend_Ops_Outcome_UnavailableInputs */
/** @typedef {{}} Kraksend_Ops_Outcome_SkippedInputs */
/** @typedef {{}} Kraksend_Ops_FailedInputs */
/** @typedef {{}} Kraksend_Campaign_CloseInputs */
/** @typedef {{}} Kraksend_Campaign_StatusInputs */
/** @typedef {{}} Kraksend_Campaign_TitleInputs */
/** @typedef {{}} Kraksend_Campaign_DescriptionInputs */
/** @typedef {{}} Kraksend_Campaign_CreateInputs */
/** @typedef {{}} Kraksend_Campaign_FromInputs */
/** @typedef {{}} Kraksend_Campaign_SubjectInputs */
/** @typedef {{}} Kraksend_Campaign_TextInputs */
/** @typedef {{}} Kraksend_Campaign_ManageInputs */
/** @typedef {{}} Kraksend_Campaign_ScheduleInputs */
/** @typedef {{}} Kraksend_Campaign_Scheduled_ForInputs */
/** @typedef {{}} Kraksend_Campaign_PauseInputs */
/** @typedef {{}} Kraksend_Campaign_ResumeInputs */
/** @typedef {{}} Kraksend_Campaign_CancelInputs */
/** @typedef {{}} Kraksend_Campaign_Confirm_CancelInputs */
/** @typedef {{}} Kraksend_Campaign_Cancel_DescriptionInputs */
/** @typedef {{}} Kraksend_Campaign_EmptyInputs */
/** @typedef {{}} Kraksend_Campaign_ReportingInputs */
/** @typedef {{}} Kraksend_Campaign_DraftInputs */
/** @typedef {{}} Kraksend_Campaign_ScheduledInputs */
/** @typedef {{}} Kraksend_Campaign_RunningInputs */
/** @typedef {{}} Kraksend_Campaign_PausedInputs */
/** @typedef {{}} Kraksend_Campaign_CancelledInputs */
/** @typedef {{}} Kraksend_Campaign_CompletedInputs */
/** @typedef {{}} Kraksend_Campaign_AudienceInputs */
/** @typedef {{}} Kraksend_Campaign_PendingInputs */
/** @typedef {{}} Kraksend_Campaign_PublishedInputs */
/** @typedef {{}} Kraksend_Campaign_SkippedInputs */
/** @typedef {{}} Kraksend_Campaign_AcceptedInputs */
/** @typedef {{}} Kraksend_Campaign_FailedInputs */
/** @typedef {{}} Kraksend_Campaign_SuppressedInputs */
/** @typedef {{}} Kraksend_Campaign_ConfirmedInputs */
/** @typedef {{}} Kraksend_Campaign_Hard_BouncedInputs */
/** @typedef {{}} Kraksend_Campaign_ComplainedInputs */
/** @typedef {{}} Kraksend_Campaign_EnglishInputs */
/** @typedef {{}} Kraksend_Campaign_FrenchInputs */
/** @typedef {{}} Kraksend_Unsubscribe_TitleInputs */
/** @typedef {{}} Kraksend_Unsubscribe_DescriptionInputs */
/** @typedef {{}} Kraksend_Unsubscribe_InvalidInputs */
/** @typedef {{}} Kraksend_Unsubscribe_UnavailableInputs */
/** @typedef {{}} Kraksend_Unsubscribe_SuccessInputs */
/** @typedef {{}} Kraksend_Contacts_TitleInputs */
/** @typedef {{}} Kraksend_Contacts_DescriptionInputs */
/** @typedef {{}} Kraksend_Contacts_CreateInputs */
/** @typedef {{}} Kraksend_Contacts_NameInputs */
/** @typedef {{}} Kraksend_Contacts_EmailInputs */
/** @typedef {{}} Kraksend_Contacts_ConsentInputs */
/** @typedef {{}} Kraksend_Contacts_UnknownInputs */
/** @typedef {{}} Kraksend_Contacts_SubscribedInputs */
/** @typedef {{}} Kraksend_Contacts_UnsubscribedInputs */
/** @typedef {{}} Kraksend_Contacts_WithdrawInputs */
/** @typedef {{}} Kraksend_Contacts_SaveInputs */
/** @typedef {{}} Kraksend_Contacts_FailedInputs */
/** @typedef {{}} Kraksend_Contacts_LoadingInputs */
/** @typedef {{}} Kraksend_Contacts_EmptyInputs */
/** @typedef {{}} Kraksend_Contacts_PreviousInputs */
/** @typedef {{}} Kraksend_Contacts_NextInputs */
/** @typedef {{}} Color_Picker_Preview_TitleInputs */
/** @typedef {{}} Color_Picker_Preview_DescriptionInputs */
/** @typedef {{}} Color_Picker_Preview_DisabledInputs */
/** @typedef {{}} Notification_Unsubscribe_TitleInputs */
/** @typedef {{}} Notification_Unsubscribe_DescriptionInputs */
/** @typedef {{}} Notification_Unsubscribe_ActionInputs */
/** @typedef {{}} Notification_Unsubscribe_SuccessInputs */
/** @typedef {{}} Notification_Unsubscribe_InvalidInputs */
/** @typedef {{}} Notification_Unsubscribe_UnavailableInputs */
/** @typedef {{}} Notification_Unsubscribe_FooterInputs */
/** @typedef {{}} Agent_Preview_Demo_DescriptionInputs */
/** @typedef {{ scenario: NonNullable<unknown> }} Agent_Preview_Demo_PromptInputs */
/** @typedef {{}} Agent_Preview_ChatInputs */
/** @typedef {{}} Agent_Preview_ToolsInputs */
/** @typedef {{}} Agent_Preview_ApprovalInputs */
/** @typedef {{}} Agent_Preview_DestructiveInputs */
/** @typedef {{}} Agent_Preview_FailureInputs */
/** @typedef {{}} Agent_Preview_ErrorInputs */
/** @typedef {{}} Agent_Preview_MarkdownInputs */
/** @typedef {{}} Agent_Preview_Tool_DescriptionInputs */
/** @typedef {{}} Agent_Preview_Search_ToolInputs */
/** @typedef {{}} Agent_Preview_Read_ToolInputs */
/** @typedef {{}} Agent_Preview_Update_ToolInputs */
/** @typedef {{}} Agent_Preview_Delete_ToolInputs */
/** @typedef {{}} Agent_Preview_Tools_ResponseInputs */
/** @typedef {{}} Agent_Preview_Tool_Failure_ResponseInputs */
/** @typedef {{}} Agent_Preview_Approved_ResponseInputs */
/** @typedef {{}} Agent_Preview_Denied_ResponseInputs */
/** @typedef {{}} Agent_Preview_Markdown_ResponseInputs */
/** @typedef {{}} Agent_Preview_Markdown_ItemInputs */
/** @typedef {{}} Agent_Preview_Response_IntroInputs */
/** @typedef {{}} Agent_Preview_Response_PlanInputs */
/** @typedef {{}} Agent_Preview_Response_FollowupInputs */
/** @typedef {{ references: NonNullable<unknown> }} Agent_Preview_Response_ReferencesInputs */
/** @typedef {{}} Effect_Form_Preview_Image_LabelInputs */
/** @typedef {{}} Data_Table_Preview_TrueInputs */
/** @typedef {{}} Data_Table_Preview_FalseInputs */
/** @typedef {{}} Data_Table_Preview_ShippedInputs */
/** @typedef {{ row: NonNullable<unknown> }} Data_Table_Preview_Toggle_BooleanInputs */
/** @typedef {{}} Data_Table_Preview_Kitchen_SinkInputs */
/** @typedef {{}} Data_Table_Preview_EmptyInputs */
/** @typedef {{}} Data_Table_Preview_ErrorInputs */
/** @typedef {{}} Data_Table_Preview_Error_MessageInputs */
/** @typedef {{}} Data_Table_Preview_LoadingInputs */
/** @typedef {{}} Data_Table_Preview_Refresh_HintInputs */
/** @typedef {{}} Data_Table_Preview_Kitchen_Sink_DescriptionInputs */
/** @typedef {{}} Data_Table_Preview_Group_ActionsInputs */
/** @typedef {{}} Data_Table_Preview_Show_Group_NameInputs */
/** @typedef {{ group: NonNullable<unknown> }} Data_Table_Preview_Group_NameInputs */
/** @typedef {{}} Data_Table_Preview_Column_TypesInputs */
/** @typedef {{}} Data_Table_Preview_Column_Types_DescriptionInputs */
/** @typedef {{}} Data_Table_Preview_No_ItemsInputs */
/** @typedef {{}} Data_Table_Preview_Manage_MembersInputs */
/** @typedef {{}} Data_Table_Preview_Member_ActionsInputs */
/** @typedef {{}} Data_Table_Preview_UserInputs */
/** @typedef {{}} Data_Table_Preview_CategoriesInputs */
/** @typedef {{}} Data_Table_Preview_Category_ProductInputs */
/** @typedef {{}} Data_Table_Preview_Category_GrowthInputs */
/** @typedef {{}} Data_Table_Preview_Category_PlatformInputs */
/** @typedef {{}} Data_Table_Preview_ImpersonateInputs */
/** @typedef {{}} Data_Table_Preview_BanInputs */
/** @typedef {{ action: NonNullable<unknown>, name: NonNullable<unknown>, row: NonNullable<unknown> }} Data_Table_Preview_Member_Action_StatusInputs */
/** @typedef {{}} Data_Table_Preview_List_IconsInputs */
/** @typedef {{}} Data_Table_Preview_List_EditableInputs */
/** @typedef {{}} Data_Table_Preview_MembersInputs */
/** @typedef {{}} Data_Table_Preview_Updated_AtInputs */
/** @typedef {{}} Error_Preview_TitleInputs */
/** @typedef {{}} Error_Preview_DescriptionInputs */
/** @typedef {{}} Error_Preview_MessageInputs */
/** @typedef {{}} Home_PageInputs */
/** @typedef {{}} About_PageInputs */
/** @typedef {{}} Example_MessageInputs */
/** @typedef {{}} Language_LabelInputs */
/** @typedef {{ locale: NonNullable<unknown> }} Current_LocaleInputs */
/** @typedef {{}} Learn_RouterInputs */
/** @typedef {{}} App_NameInputs */
/** @typedef {{}} Brand_PreviewInputs */
/** @typedef {{}} Brand_Back_HomeInputs */
/** @typedef {{}} Brand_TitleInputs */
/** @typedef {{}} Brand_DescriptionInputs */
/** @typedef {{}} Brand_LightInputs */
/** @typedef {{}} Brand_DarkInputs */
/** @typedef {{}} Brand_AuthInputs */
/** @typedef {{}} Brand_UptimeInputs */
/** @typedef {{}} Brand_TemplateInputs */
/** @typedef {{}} Brand_AnalyticsInputs */
/** @typedef {{}} Brand_WebhooksInputs */
/** @typedef {{}} Brand_AssetsInputs */
/** @typedef {{}} Brand_NotificationsInputs */
/** @typedef {{}} Brand_Github_TitleInputs */
/** @typedef {{}} Brand_Github_DescriptionInputs */
/** @typedef {{}} Brand_Github_BannerInputs */
/** @typedef {{}} Brand_Github_AvatarInputs */
/** @typedef {{}} Brand_Github_ReadmeInputs */
/** @typedef {{}} Brand_Github_GuideInputs */
/** @typedef {{}} Brand_Github_LogoInputs */
/** @typedef {{ asset: NonNullable<unknown>, format: NonNullable<unknown> }} Brand_Download_ArtworkInputs */
/** @typedef {{}} Registry_Search_PlaceholderInputs */
/** @typedef {{}} Registry_Search_TitleInputs */
/** @typedef {{}} Registry_Search_DescriptionInputs */
/** @typedef {{}} Registry_Search_Input_PlaceholderInputs */
/** @typedef {{}} Registry_Search_EmptyInputs */
/** @typedef {{}} Registry_Search_Section_NotificationsInputs */
/** @typedef {{}} Registry_Search_Notification_ServiceInputs */
/** @typedef {{}} Registry_Search_Notification_Service_DescriptionInputs */
/** @typedef {{}} Registry_Search_Ses_ChannelInputs */
/** @typedef {{}} Registry_Search_Ses_Channel_DescriptionInputs */
/** @typedef {{}} Registry_NewInputs */
/** @typedef {{ date: NonNullable<unknown> }} Registry_Last_UpdatedInputs */
/** @typedef {{}} Table_Clear_SearchInputs */
/** @typedef {{}} Home_EyebrowInputs */
/** @typedef {{}} Home_TitleInputs */
/** @typedef {{}} Home_DescriptionInputs */
/** @typedef {{}} Home_Nav_DocsInputs */
/** @typedef {{}} Home_Primary_NavigationInputs */
/** @typedef {{}} Home_Nav_ProjectsInputs */
/** @typedef {{}} Home_Nav_PreviewsInputs */
/** @typedef {{}} Home_Previews_TitleInputs */
/** @typedef {{ title: NonNullable<unknown> }} Home_Demo_View_DocsInputs */
/** @typedef {{}} Home_Gallery_ActionInputs */
/** @typedef {{}} Home_Gallery_CodeInputs */
/** @typedef {{}} Home_Gallery_FilesInputs */
/** @typedef {{}} Home_Gallery_Files_DescriptionInputs */
/** @typedef {{}} Home_Gallery_EditorInputs */
/** @typedef {{}} Home_Gallery_Editor_SampleInputs */
/** @typedef {{}} Home_Gallery_ScheduleInputs */
/** @typedef {{}} Home_Gallery_DateInputs */
/** @typedef {{}} Home_Gallery_TimeInputs */
/** @typedef {{}} Home_Gallery_ColorInputs */
/** @typedef {{ color: NonNullable<unknown> }} Home_Gallery_Use_ColorInputs */
/** @typedef {{}} Home_Gallery_QrInputs */
/** @typedef {{}} Home_Gallery_IdenticonInputs */
/** @typedef {{}} Home_Gallery_SeedInputs */
/** @typedef {{}} Home_Gallery_PlaylistInputs */
/** @typedef {{}} Home_Gallery_Track_BlueInputs */
/** @typedef {{}} Home_Gallery_Track_GreenInputs */
/** @typedef {{}} Home_Gallery_Track_PurpleInputs */
/** @typedef {{}} Home_Gallery_CounterInputs */
/** @typedef {{}} Home_Gallery_Counter_IncrementInputs */
/** @typedef {{}} Home_Gallery_Choice_CardsInputs */
/** @typedef {{}} Home_Gallery_Phone_NumberInputs */
/** @typedef {{}} Home_Gallery_TimezoneInputs */
/** @typedef {{}} Home_MenuInputs */
/** @typedef {{}} Home_Browse_RegistryInputs */
/** @typedef {{}} Home_View_GithubInputs */
/** @typedef {{}} Home_Registry_TotalsInputs */
/** @typedef {{}} Home_Preview_TemplateInputs */
/** @typedef {{}} Home_Capability_Install_DescriptionInputs */
/** @typedef {{}} Stats_Card_Preview_LabelInputs */
/** @typedef {{}} Stats_Card_Preview_StandaloneInputs */
/** @typedef {{}} Stats_Card_Preview_TabsInputs */
/** @typedef {{}} Stats_Card_Preview_GridInputs */
/** @typedef {{}} Home_Stats_Components_TitleInputs */
/** @typedef {{}} Home_Stats_Components_DescriptionInputs */
/** @typedef {{}} Home_Stats_Services_TitleInputs */
/** @typedef {{}} Home_Stats_Services_DescriptionInputs */
/** @typedef {{}} Home_Stats_Total_TitleInputs */
/** @typedef {{}} Home_Stats_Total_DescriptionInputs */
/** @typedef {{}} View_DocsInputs */
/** @typedef {{}} Krakstack_Repositories_HeadingInputs */
/** @typedef {{}} Krakstack_Packages_HeadingInputs */
/** @typedef {{}} Krakstack_Site_Template_TitleInputs */
/** @typedef {{}} Krakstack_Site_Template_DescriptionInputs */
/** @typedef {{}} Pagination_Preview_TitleInputs */
/** @typedef {{}} Pagination_Preview_DescriptionInputs */
/** @typedef {{}} Pagination_Preview_FullInputs */
/** @typedef {{}} Pagination_Preview_CompactInputs */
/** @typedef {{}} File_Picker_Preview_Document_TitleInputs */
/** @typedef {{}} File_Picker_Preview_Document_DescriptionInputs */
/** @typedef {{}} File_Picker_Preview_Image_TitleInputs */
/** @typedef {{}} File_Picker_Preview_Image_DescriptionInputs */
/** @typedef {{}} File_Picker_Preview_Selected_Image_AltInputs */
/** @typedef {{}} File_Picker_Preview_Multiple_TitleInputs */
/** @typedef {{}} Asset_Input_Preview_Upload_FilesInputs */
/** @typedef {{}} Asset_Input_Preview_Bulk_TitleInputs */
/** @typedef {{}} Asset_Input_Preview_Upload_DescriptionInputs */
/** @typedef {{}} Asset_Table_Preview_Actions_HintInputs */
/** @typedef {{}} Asset_Table_Preview_PopulatedInputs */
/** @typedef {{}} Asset_Table_Preview_EmptyInputs */
/** @typedef {{}} File_Picker_Preview_Multiple_DescriptionInputs */
/** @typedef {{ number: NonNullable<unknown> }} Virtualized_Combobox_Preview_CityInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Single_TitleInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_DescriptionInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Single_LabelInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Single_PlaceholderInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_EmptyInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Multiple_TitleInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Multiple_DescriptionInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Multiple_LabelInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Multiple_PlaceholderInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Details_TitleInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Details_DescriptionInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Details_LabelInputs */
/** @typedef {{}} Virtualized_Combobox_Preview_Details_EmptyInputs */
/** @typedef {{}} Qr_Code_Preview_LabelInputs */
/** @typedef {{}} Qr_Code_Preview_UrlInputs */
/** @typedef {{}} Docs_Not_FoundInputs */
/** @typedef {{}} Docs_Load_FailedInputs */
/** @typedef {{}} Docs_RetryInputs */
/** @typedef {{}} Docs_Section_Getting_StartedInputs */
/** @typedef {{}} Docs_Section_ComponentsInputs */
/** @typedef {{}} Docs_Section_LibrariesInputs */
/** @typedef {{}} Docs_Section_ProvidersInputs */
/** @typedef {{}} Docs_Section_ServicesInputs */
/** @typedef {{}} Docs_Section_ModulesInputs */
/** @typedef {{}} Docs_Section_NotificationsInputs */
/** @typedef {{}} Docs_Section_ConfigurationInputs */
/** @typedef {{}} Docs_Section_RegistryInputs */
import * as __en from "./en.js"
import * as __fr from "./fr.js"
/**
* | output |
* | --- |
* | "Title" |
*
* @param {Filter_Button_Demo_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const filter_button_demo_title = /** @type {((inputs?: Filter_Button_Demo_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Filter_Button_Demo_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.filter_button_demo_title(inputs)
	return __fr.filter_button_demo_title(inputs)
});
/**
* | output |
* | --- |
* | "Priority" |
*
* @param {Filter_Button_Demo_PriorityInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const filter_button_demo_priority = /** @type {((inputs?: Filter_Button_Demo_PriorityInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Filter_Button_Demo_PriorityInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.filter_button_demo_priority(inputs)
	return __fr.filter_button_demo_priority(inputs)
});
/**
* | output |
* | --- |
* | "High" |
*
* @param {Filter_Button_Demo_HighInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const filter_button_demo_high = /** @type {((inputs?: Filter_Button_Demo_HighInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Filter_Button_Demo_HighInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.filter_button_demo_high(inputs)
	return __fr.filter_button_demo_high(inputs)
});
/**
* | output |
* | --- |
* | "Normal" |
*
* @param {Filter_Button_Demo_NormalInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const filter_button_demo_normal = /** @type {((inputs?: Filter_Button_Demo_NormalInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Filter_Button_Demo_NormalInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.filter_button_demo_normal(inputs)
	return __fr.filter_button_demo_normal(inputs)
});
/**
* | output |
* | --- |
* | "List" |
*
* @param {View_Button_Demo_ListInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const view_button_demo_list = /** @type {((inputs?: View_Button_Demo_ListInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<View_Button_Demo_ListInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.view_button_demo_list(inputs)
	return __fr.view_button_demo_list(inputs)
});
/**
* | output |
* | --- |
* | "Gallery" |
*
* @param {View_Button_Demo_GalleryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const view_button_demo_gallery = /** @type {((inputs?: View_Button_Demo_GalleryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<View_Button_Demo_GalleryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.view_button_demo_gallery(inputs)
	return __fr.view_button_demo_gallery(inputs)
});
/**
* | output |
* | --- |
* | "With label" |
*
* @param {Button_Demo_With_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_demo_with_label = /** @type {((inputs?: Button_Demo_With_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Demo_With_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_demo_with_label(inputs)
	return __fr.button_demo_with_label(inputs)
});
/**
* | output |
* | --- |
* | "Icon only" |
*
* @param {Button_Demo_Icon_OnlyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_demo_icon_only = /** @type {((inputs?: Button_Demo_Icon_OnlyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Demo_Icon_OnlyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_demo_icon_only(inputs)
	return __fr.button_demo_icon_only(inputs)
});
/**
* | output |
* | --- |
* | "Name" |
*
* @param {View_Button_Demo_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const view_button_demo_name = /** @type {((inputs?: View_Button_Demo_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<View_Button_Demo_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.view_button_demo_name(inputs)
	return __fr.view_button_demo_name(inputs)
});
/**
* | output |
* | --- |
* | "Priority" |
*
* @param {View_Button_Demo_PriorityInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const view_button_demo_priority = /** @type {((inputs?: View_Button_Demo_PriorityInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<View_Button_Demo_PriorityInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.view_button_demo_priority(inputs)
	return __fr.view_button_demo_priority(inputs)
});
/**
* | output |
* | --- |
* | "Status" |
*
* @param {View_Button_Demo_StatusInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const view_button_demo_status = /** @type {((inputs?: View_Button_Demo_StatusInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<View_Button_Demo_StatusInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.view_button_demo_status(inputs)
	return __fr.view_button_demo_status(inputs)
});
/**
* | output |
* | --- |
* | "Document" |
*
* @param {Markdown_Editor_Demo_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_label = /** @type {((inputs?: Markdown_Editor_Demo_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_label(inputs)
	return __fr.markdown_editor_demo_label(inputs)
});
/**
* | output |
* | --- |
* | "Markdown value" |
*
* @param {Markdown_Editor_Demo_SourceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_source = /** @type {((inputs?: Markdown_Editor_Demo_SourceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_SourceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_source(inputs)
	return __fr.markdown_editor_demo_source(inputs)
});
/**
* | output |
* | --- |
* | "Rendered Markdown" |
*
* @param {Markdown_Editor_Demo_PreviewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_preview = /** @type {((inputs?: Markdown_Editor_Demo_PreviewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_PreviewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_preview(inputs)
	return __fr.markdown_editor_demo_preview(inputs)
});
/**
* | output |
* | --- |
* | "Editor layout" |
*
* @param {Markdown_Editor_Demo_ModeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_mode = /** @type {((inputs?: Markdown_Editor_Demo_ModeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_ModeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_mode(inputs)
	return __fr.markdown_editor_demo_mode(inputs)
});
/**
* | output |
* | --- |
* | "Standard" |
*
* @param {Markdown_Editor_Demo_StandardInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_standard = /** @type {((inputs?: Markdown_Editor_Demo_StandardInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_StandardInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_standard(inputs)
	return __fr.markdown_editor_demo_standard(inputs)
});
/**
* | output |
* | --- |
* | "Compact" |
*
* @param {Markdown_Editor_Demo_CompactInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_compact = /** @type {((inputs?: Markdown_Editor_Demo_CompactInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_CompactInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_compact(inputs)
	return __fr.markdown_editor_demo_compact(inputs)
});
/**
* | output |
* | --- |
* | "Reset document" |
*
* @param {Markdown_Editor_Demo_ResetInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_reset = /** @type {((inputs?: Markdown_Editor_Demo_ResetInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_ResetInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_reset(inputs)
	return __fr.markdown_editor_demo_reset(inputs)
});
/**
* | output |
* | --- |
* | "First name" |
*
* @param {Markdown_Editor_Demo_First_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_first_name = /** @type {((inputs?: Markdown_Editor_Demo_First_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_First_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_first_name(inputs)
	return __fr.markdown_editor_demo_first_name(inputs)
});
/**
* | output |
* | --- |
* | "## A short note Select a few words and make them **bold** or _italic_. - Write in the editor - Copy the Markdown below" |
*
* @param {Markdown_Editor_Demo_DocumentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const markdown_editor_demo_document = /** @type {((inputs?: Markdown_Editor_Demo_DocumentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Markdown_Editor_Demo_DocumentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.markdown_editor_demo_document(inputs)
	return __fr.markdown_editor_demo_document(inputs)
});
/**
* | output |
* | --- |
* | "Name" |
*
* @param {Agent_Example_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_name = /** @type {((inputs?: Agent_Example_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_name(inputs)
	return __fr.agent_example_name(inputs)
});
/**
* | output |
* | --- |
* | "Description" |
*
* @param {Agent_Example_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_description = /** @type {((inputs?: Agent_Example_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_description(inputs)
	return __fr.agent_example_description(inputs)
});
/**
* | output |
* | --- |
* | "Enter a name." |
*
* @param {Agent_Example_Name_RequiredInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_name_required = /** @type {((inputs?: Agent_Example_Name_RequiredInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_Name_RequiredInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_name_required(inputs)
	return __fr.agent_example_name_required(inputs)
});
/**
* | output |
* | --- |
* | "Create example" |
*
* @param {Agent_Example_CreateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_create = /** @type {((inputs?: Agent_Example_CreateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_CreateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_create(inputs)
	return __fr.agent_example_create(inputs)
});
/**
* | output |
* | --- |
* | "Edit example" |
*
* @param {Agent_Example_EditInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_edit = /** @type {((inputs?: Agent_Example_EditInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_EditInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_edit(inputs)
	return __fr.agent_example_edit(inputs)
});
/**
* | output |
* | --- |
* | "Delete example" |
*
* @param {Agent_Example_DeleteInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_delete = /** @type {((inputs?: Agent_Example_DeleteInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_DeleteInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_delete(inputs)
	return __fr.agent_example_delete(inputs)
});
/**
* | output |
* | --- |
* | "Toggle active status" |
*
* @param {Agent_Example_ToggleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_toggle = /** @type {((inputs?: Agent_Example_ToggleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_ToggleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_toggle(inputs)
	return __fr.agent_example_toggle(inputs)
});
/**
* | output |
* | --- |
* | "Status" |
*
* @param {Agent_Example_StatusInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_status = /** @type {((inputs?: Agent_Example_StatusInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_StatusInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_status(inputs)
	return __fr.agent_example_status(inputs)
});
/**
* | output |
* | --- |
* | "Active" |
*
* @param {Agent_Example_ActiveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_active = /** @type {((inputs?: Agent_Example_ActiveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_ActiveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_active(inputs)
	return __fr.agent_example_active(inputs)
});
/**
* | output |
* | --- |
* | "Inactive" |
*
* @param {Agent_Example_InactiveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_inactive = /** @type {((inputs?: Agent_Example_InactiveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_InactiveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_inactive(inputs)
	return __fr.agent_example_inactive(inputs)
});
/**
* | output |
* | --- |
* | "Loading examples…" |
*
* @param {Agent_Example_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_loading = /** @type {((inputs?: Agent_Example_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_loading(inputs)
	return __fr.agent_example_loading(inputs)
});
/**
* | output |
* | --- |
* | "No examples yet." |
*
* @param {Agent_Example_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_empty = /** @type {((inputs?: Agent_Example_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_empty(inputs)
	return __fr.agent_example_empty(inputs)
});
/**
* | output |
* | --- |
* | "Could not load examples." |
*
* @param {Agent_Example_Load_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_load_failed = /** @type {((inputs?: Agent_Example_Load_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_Load_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_load_failed(inputs)
	return __fr.agent_example_load_failed(inputs)
});
/**
* | output |
* | --- |
* | "Could not save the example." |
*
* @param {Agent_Example_Save_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_save_failed = /** @type {((inputs?: Agent_Example_Save_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_Save_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_save_failed(inputs)
	return __fr.agent_example_save_failed(inputs)
});
/**
* | output |
* | --- |
* | "Could not complete the action." |
*
* @param {Agent_Example_Action_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_action_failed = /** @type {((inputs?: Agent_Example_Action_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_Action_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_action_failed(inputs)
	return __fr.agent_example_action_failed(inputs)
});
/**
* | output |
* | --- |
* | "Try again" |
*
* @param {Agent_Example_RetryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_example_retry = /** @type {((inputs?: Agent_Example_RetryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Example_RetryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_example_retry(inputs)
	return __fr.agent_example_retry(inputs)
});
/**
* | output |
* | --- |
* | "Food" |
*
* @param {Charts_FoodInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_food = /** @type {((inputs?: Charts_FoodInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_FoodInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_food(inputs)
	return __fr.charts_food(inputs)
});
/**
* | output |
* | --- |
* | "Transport" |
*
* @param {Charts_TransportInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_transport = /** @type {((inputs?: Charts_TransportInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_TransportInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_transport(inputs)
	return __fr.charts_transport(inputs)
});
/**
* | output |
* | --- |
* | "Shopping" |
*
* @param {Charts_ShoppingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_shopping = /** @type {((inputs?: Charts_ShoppingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_ShoppingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_shopping(inputs)
	return __fr.charts_shopping(inputs)
});
/**
* | output |
* | --- |
* | "Entertainment" |
*
* @param {Charts_EntertainmentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_entertainment = /** @type {((inputs?: Charts_EntertainmentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_EntertainmentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_entertainment(inputs)
	return __fr.charts_entertainment(inputs)
});
/**
* | output |
* | --- |
* | "Bills" |
*
* @param {Charts_BillsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_bills = /** @type {((inputs?: Charts_BillsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_BillsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_bills(inputs)
	return __fr.charts_bills(inputs)
});
/**
* | output |
* | --- |
* | "Motion" |
*
* @param {Charts_MotionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_motion = /** @type {((inputs?: Charts_MotionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_MotionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_motion(inputs)
	return __fr.charts_motion(inputs)
});
/**
* | output |
* | --- |
* | "Standard" |
*
* @param {Charts_Motion_StandardInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_motion_standard = /** @type {((inputs?: Charts_Motion_StandardInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Motion_StandardInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_motion_standard(inputs)
	return __fr.charts_motion_standard(inputs)
});
/**
* | output |
* | --- |
* | "Spring" |
*
* @param {Charts_Motion_SpringInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_motion_spring = /** @type {((inputs?: Charts_Motion_SpringInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Motion_SpringInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_motion_spring(inputs)
	return __fr.charts_motion_spring(inputs)
});
/**
* | output |
* | --- |
* | "Fade and tween" |
*
* @param {Charts_Motion_LiteInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_motion_lite = /** @type {((inputs?: Charts_Motion_LiteInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Motion_LiteInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_motion_lite(inputs)
	return __fr.charts_motion_lite(inputs)
});
/**
* | output |
* | --- |
* | "None" |
*
* @param {Charts_Motion_NoneInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_motion_none = /** @type {((inputs?: Charts_Motion_NoneInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Motion_NoneInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_motion_none(inputs)
	return __fr.charts_motion_none(inputs)
});
/**
* | output |
* | --- |
* | "Rerender charts" |
*
* @param {Charts_RerenderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_rerender = /** @type {((inputs?: Charts_RerenderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_RerenderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_rerender(inputs)
	return __fr.charts_rerender(inputs)
});
/**
* | output |
* | --- |
* | "Live data" |
*
* @param {Charts_Live_DataInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_live_data = /** @type {((inputs?: Charts_Live_DataInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Live_DataInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_live_data(inputs)
	return __fr.charts_live_data(inputs)
});
/**
* | output |
* | --- |
* | "September spending by category" |
*
* @param {Charts_Spending_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_spending_label = /** @type {((inputs?: Charts_Spending_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Spending_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_spending_label(inputs)
	return __fr.charts_spending_label(inputs)
});
/**
* | output |
* | --- |
* | "Daily spending by category (stacked bars, from-zero motion with Standard or Spring)" |
*
* @param {Charts_Stacked_SpendingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_stacked_spending = /** @type {((inputs?: Charts_Stacked_SpendingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Stacked_SpendingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_stacked_spending(inputs)
	return __fr.charts_stacked_spending(inputs)
});
/**
* | output |
* | --- |
* | "Total spending by day" |
*
* @param {Charts_Daily_TotalInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_daily_total = /** @type {((inputs?: Charts_Daily_TotalInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Daily_TotalInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_daily_total(inputs)
	return __fr.charts_daily_total(inputs)
});
/**
* | output |
* | --- |
* | "Total spending by category" |
*
* @param {Charts_Category_TotalInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const charts_category_total = /** @type {((inputs?: Charts_Category_TotalInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Charts_Category_TotalInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.charts_category_total(inputs)
	return __fr.charts_category_total(inputs)
});
/**
* | output |
* | --- |
* | "Permissions" |
*
* @param {Permissions_Input_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_title = /** @type {((inputs?: Permissions_Input_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_title(inputs)
	return __fr.permissions_input_title(inputs)
});
/**
* | output |
* | --- |
* | "Select all" |
*
* @param {Permissions_Input_Select_AllInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_select_all = /** @type {((inputs?: Permissions_Input_Select_AllInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_Select_AllInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_select_all(inputs)
	return __fr.permissions_input_select_all(inputs)
});
/**
* | output |
* | --- |
* | "Clear all" |
*
* @param {Permissions_Input_Clear_AllInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_clear_all = /** @type {((inputs?: Permissions_Input_Clear_AllInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_Clear_AllInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_clear_all(inputs)
	return __fr.permissions_input_clear_all(inputs)
});
/**
* | output |
* | --- |
* | "Documents" |
*
* @param {Permissions_Input_GroupInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_group = /** @type {((inputs?: Permissions_Input_GroupInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_GroupInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_group(inputs)
	return __fr.permissions_input_group(inputs)
});
/**
* | output |
* | --- |
* | "Read documents" |
*
* @param {Permissions_Input_ReadInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_read = /** @type {((inputs?: Permissions_Input_ReadInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_ReadInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_read(inputs)
	return __fr.permissions_input_read(inputs)
});
/**
* | output |
* | --- |
* | "Edit documents" |
*
* @param {Permissions_Input_EditInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_edit = /** @type {((inputs?: Permissions_Input_EditInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_EditInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_edit(inputs)
	return __fr.permissions_input_edit(inputs)
});
/**
* | output |
* | --- |
* | "Create documents" |
*
* @param {Permissions_Input_CreateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_create = /** @type {((inputs?: Permissions_Input_CreateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_CreateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_create(inputs)
	return __fr.permissions_input_create(inputs)
});
/**
* | output |
* | --- |
* | "Delete documents" |
*
* @param {Permissions_Input_DeleteInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_delete = /** @type {((inputs?: Permissions_Input_DeleteInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_DeleteInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_delete(inputs)
	return __fr.permissions_input_delete(inputs)
});
/**
* | output |
* | --- |
* | "Reports" |
*
* @param {Permissions_Input_ReportsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_reports = /** @type {((inputs?: Permissions_Input_ReportsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_ReportsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_reports(inputs)
	return __fr.permissions_input_reports(inputs)
});
/**
* | output |
* | --- |
* | "Read reports" |
*
* @param {Permissions_Input_Read_ReportsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_read_reports = /** @type {((inputs?: Permissions_Input_Read_ReportsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_Read_ReportsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_read_reports(inputs)
	return __fr.permissions_input_read_reports(inputs)
});
/**
* | output |
* | --- |
* | "Export reports" |
*
* @param {Permissions_Input_Export_ReportsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_export_reports = /** @type {((inputs?: Permissions_Input_Export_ReportsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_Export_ReportsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_export_reports(inputs)
	return __fr.permissions_input_export_reports(inputs)
});
/**
* | output |
* | --- |
* | "Team" |
*
* @param {Permissions_Input_TeamInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_team = /** @type {((inputs?: Permissions_Input_TeamInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_TeamInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_team(inputs)
	return __fr.permissions_input_team(inputs)
});
/**
* | output |
* | --- |
* | "View team members" |
*
* @param {Permissions_Input_Read_TeamInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_read_team = /** @type {((inputs?: Permissions_Input_Read_TeamInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_Read_TeamInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_read_team(inputs)
	return __fr.permissions_input_read_team(inputs)
});
/**
* | output |
* | --- |
* | "Invite team members" |
*
* @param {Permissions_Input_Invite_TeamInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const permissions_input_invite_team = /** @type {((inputs?: Permissions_Input_Invite_TeamInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Permissions_Input_Invite_TeamInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.permissions_input_invite_team(inputs)
	return __fr.permissions_input_invite_team(inputs)
});
/**
* | output |
* | --- |
* | "Animate switches" |
*
* @param {Switch_AnimateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const switch_animate = /** @type {((inputs?: Switch_AnimateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Switch_AnimateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.switch_animate(inputs)
	return __fr.switch_animate(inputs)
});
/**
* | output |
* | --- |
* | "Rectangular" |
*
* @param {Switch_RectangularInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const switch_rectangular = /** @type {((inputs?: Switch_RectangularInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Switch_RectangularInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.switch_rectangular(inputs)
	return __fr.switch_rectangular(inputs)
});
/**
* | output |
* | --- |
* | "Rounded" |
*
* @param {Switch_RoundedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const switch_rounded = /** @type {((inputs?: Switch_RoundedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Switch_RoundedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.switch_rounded(inputs)
	return __fr.switch_rounded(inputs)
});
/**
* | output |
* | --- |
* | "With text" |
*
* @param {Switch_With_TextInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const switch_with_text = /** @type {((inputs?: Switch_With_TextInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Switch_With_TextInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.switch_with_text(inputs)
	return __fr.switch_with_text(inputs)
});
/**
* | output |
* | --- |
* | "Without text" |
*
* @param {Switch_Without_TextInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const switch_without_text = /** @type {((inputs?: Switch_Without_TextInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Switch_Without_TextInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.switch_without_text(inputs)
	return __fr.switch_without_text(inputs)
});
/**
* | output |
* | --- |
* | "Summary" |
*
* @param {Hint_Demo_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const hint_demo_label = /** @type {((inputs?: Hint_Demo_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Hint_Demo_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.hint_demo_label(inputs)
	return __fr.hint_demo_label(inputs)
});
/**
* | output |
* | --- |
* | "Keep your summary short and clear. Explain what someone can expect." |
*
* @param {Hint_Demo_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const hint_demo_help = /** @type {((inputs?: Hint_Demo_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Hint_Demo_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.hint_demo_help(inputs)
	return __fr.hint_demo_help(inputs)
});
/**
* | output |
* | --- |
* | "Summary help" |
*
* @param {Hint_Demo_TriggerInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const hint_demo_trigger = /** @type {((inputs?: Hint_Demo_TriggerInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Hint_Demo_TriggerInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.hint_demo_trigger(inputs)
	return __fr.hint_demo_trigger(inputs)
});
/**
* | output |
* | --- |
* | "Icon-only hint" |
*
* @param {Hint_Demo_Icon_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const hint_demo_icon_label = /** @type {((inputs?: Hint_Demo_Icon_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Hint_Demo_Icon_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.hint_demo_icon_label(inputs)
	return __fr.hint_demo_icon_label(inputs)
});
/**
* | output |
* | --- |
* | "Hover, focus or tap the lightbulb to read this guidance." |
*
* @param {Hint_Demo_Icon_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const hint_demo_icon_help = /** @type {((inputs?: Hint_Demo_Icon_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Hint_Demo_Icon_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.hint_demo_icon_help(inputs)
	return __fr.hint_demo_icon_help(inputs)
});
/**
* | output |
* | --- |
* | "More information" |
*
* @param {Hint_Demo_Icon_TriggerInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const hint_demo_icon_trigger = /** @type {((inputs?: Hint_Demo_Icon_TriggerInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Hint_Demo_Icon_TriggerInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.hint_demo_icon_trigger(inputs)
	return __fr.hint_demo_icon_trigger(inputs)
});
/**
* | output |
* | --- |
* | "Bold" |
*
* @param {Rich_Text_BoldInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_bold = /** @type {((inputs?: Rich_Text_BoldInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_BoldInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_bold(inputs)
	return __fr.rich_text_bold(inputs)
});
/**
* | output |
* | --- |
* | "Italic" |
*
* @param {Rich_Text_ItalicInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_italic = /** @type {((inputs?: Rich_Text_ItalicInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_ItalicInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_italic(inputs)
	return __fr.rich_text_italic(inputs)
});
/**
* | output |
* | --- |
* | "Underline" |
*
* @param {Rich_Text_UnderlineInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_underline = /** @type {((inputs?: Rich_Text_UnderlineInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_UnderlineInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_underline(inputs)
	return __fr.rich_text_underline(inputs)
});
/**
* | output |
* | --- |
* | "Undo" |
*
* @param {Rich_Text_UndoInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_undo = /** @type {((inputs?: Rich_Text_UndoInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_UndoInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_undo(inputs)
	return __fr.rich_text_undo(inputs)
});
/**
* | output |
* | --- |
* | "Redo" |
*
* @param {Rich_Text_RedoInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_redo = /** @type {((inputs?: Rich_Text_RedoInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_RedoInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_redo(inputs)
	return __fr.rich_text_redo(inputs)
});
/**
* | output |
* | --- |
* | "Link" |
*
* @param {Rich_Text_LinkInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_link = /** @type {((inputs?: Rich_Text_LinkInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_LinkInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_link(inputs)
	return __fr.rich_text_link(inputs)
});
/**
* | output |
* | --- |
* | "Remove link" |
*
* @param {Rich_Text_UnlinkInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_unlink = /** @type {((inputs?: Rich_Text_UnlinkInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_UnlinkInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_unlink(inputs)
	return __fr.rich_text_unlink(inputs)
});
/**
* | output |
* | --- |
* | "Link URL" |
*
* @param {Rich_Text_Link_UrlInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_link_url = /** @type {((inputs?: Rich_Text_Link_UrlInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_Link_UrlInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_link_url(inputs)
	return __fr.rich_text_link_url(inputs)
});
/**
* | output |
* | --- |
* | "Apply link" |
*
* @param {Rich_Text_ApplyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_apply = /** @type {((inputs?: Rich_Text_ApplyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_ApplyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_apply(inputs)
	return __fr.rich_text_apply(inputs)
});
/**
* | output |
* | --- |
* | "Cancel" |
*
* @param {Rich_Text_CancelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_cancel = /** @type {((inputs?: Rich_Text_CancelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_CancelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_cancel(inputs)
	return __fr.rich_text_cancel(inputs)
});
/**
* | output |
* | --- |
* | "Insert variable" |
*
* @param {Rich_Text_VariableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_variable = /** @type {((inputs?: Rich_Text_VariableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_VariableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_variable(inputs)
	return __fr.rich_text_variable(inputs)
});
/**
* | output |
* | --- |
* | "Paragraph" |
*
* @param {Rich_Text_ParagraphInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_paragraph = /** @type {((inputs?: Rich_Text_ParagraphInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_ParagraphInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_paragraph(inputs)
	return __fr.rich_text_paragraph(inputs)
});
/**
* | output |
* | --- |
* | "Heading" |
*
* @param {Rich_Text_HeadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_heading = /** @type {((inputs?: Rich_Text_HeadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_HeadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_heading(inputs)
	return __fr.rich_text_heading(inputs)
});
/**
* | output |
* | --- |
* | "Bulleted list" |
*
* @param {Rich_Text_BulletInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_bullet = /** @type {((inputs?: Rich_Text_BulletInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_BulletInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_bullet(inputs)
	return __fr.rich_text_bullet(inputs)
});
/**
* | output |
* | --- |
* | "Numbered list" |
*
* @param {Rich_Text_NumberedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_numbered = /** @type {((inputs?: Rich_Text_NumberedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_NumberedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_numbered(inputs)
	return __fr.rich_text_numbered(inputs)
});
/**
* | output |
* | --- |
* | "Text formatting" |
*
* @param {Rich_Text_ToolbarInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_toolbar = /** @type {((inputs?: Rich_Text_ToolbarInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_ToolbarInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_toolbar(inputs)
	return __fr.rich_text_toolbar(inputs)
});
/**
* | output |
* | --- |
* | "The content is too long or contains an unsupported value." |
*
* @param {Rich_Text_InvalidInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_invalid = /** @type {((inputs?: Rich_Text_InvalidInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_InvalidInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_invalid(inputs)
	return __fr.rich_text_invalid(inputs)
});
/**
* | output |
* | --- |
* | "Enter an HTTPS or mailto link." |
*
* @param {Rich_Text_Invalid_LinkInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const rich_text_invalid_link = /** @type {((inputs?: Rich_Text_Invalid_LinkInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Rich_Text_Invalid_LinkInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.rich_text_invalid_link(inputs)
	return __fr.rich_text_invalid_link(inputs)
});
/**
* | output |
* | --- |
* | "Export email" |
*
* @param {Email_Composer_ExportInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_export = /** @type {((inputs?: Email_Composer_ExportInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_ExportInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_export(inputs)
	return __fr.email_composer_export(inputs)
});
/**
* | output |
* | --- |
* | "Exporting…" |
*
* @param {Email_Composer_ExportingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_exporting = /** @type {((inputs?: Email_Composer_ExportingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_ExportingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_exporting(inputs)
	return __fr.email_composer_exporting(inputs)
});
/**
* | output |
* | --- |
* | "The email preview could not be generated. Please try again." |
*
* @param {Email_Composer_Export_ErrorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_export_error = /** @type {((inputs?: Email_Composer_Export_ErrorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_Export_ErrorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_export_error(inputs)
	return __fr.email_composer_export_error(inputs)
});
/**
* | output |
* | --- |
* | "Email message" |
*
* @param {Email_Composer_Demo_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_demo_label = /** @type {((inputs?: Email_Composer_Demo_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_Demo_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_demo_label(inputs)
	return __fr.email_composer_demo_label(inputs)
});
/**
* | output |
* | --- |
* | "A warm welcome" |
*
* @param {Email_Composer_Demo_HeadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_demo_heading = /** @type {((inputs?: Email_Composer_Demo_HeadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_Demo_HeadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_demo_heading(inputs)
	return __fr.email_composer_demo_heading(inputs)
});
/**
* | output |
* | --- |
* | "Write your email directly here. Select text to format it, add links, and use lists—without rearranging a canvas." |
*
* @param {Email_Composer_Demo_BodyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_demo_body = /** @type {((inputs?: Email_Composer_Demo_BodyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_Demo_BodyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_demo_body(inputs)
	return __fr.email_composer_demo_body(inputs)
});
/**
* | output |
* | --- |
* | "Email preview" |
*
* @param {Email_Composer_Demo_PreviewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_demo_preview = /** @type {((inputs?: Email_Composer_Demo_PreviewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_Demo_PreviewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_demo_preview(inputs)
	return __fr.email_composer_demo_preview(inputs)
});
/**
* | output |
* | --- |
* | "Plain-text email" |
*
* @param {Email_Composer_Demo_TextInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_composer_demo_text = /** @type {((inputs?: Email_Composer_Demo_TextInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Composer_Demo_TextInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_composer_demo_text(inputs)
	return __fr.email_composer_demo_text(inputs)
});
/**
* | output |
* | --- |
* | "Deprecated: use Email Composer for new integrations. This canvas editor is retained only for existing documents." |
*
* @param {Email_Editor_DeprecatedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_deprecated = /** @type {((inputs?: Email_Editor_DeprecatedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_DeprecatedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_deprecated(inputs)
	return __fr.email_editor_deprecated(inputs)
});
/**
* | output |
* | --- |
* | "Loading page…" |
*
* @param {Page_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const page_loading = /** @type {((inputs?: Page_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Page_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.page_loading(inputs)
	return __fr.page_loading(inputs)
});
/**
* | output |
* | --- |
* | "Counter" |
*
* @param {Counter_Example_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_title = /** @type {((inputs?: Counter_Example_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_title(inputs)
	return __fr.counter_example_title(inputs)
});
/**
* | output |
* | --- |
* | "Decrease" |
*
* @param {Counter_Example_DecrementInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_decrement = /** @type {((inputs?: Counter_Example_DecrementInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_DecrementInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_decrement(inputs)
	return __fr.counter_example_decrement(inputs)
});
/**
* | output |
* | --- |
* | "Increase" |
*
* @param {Counter_Example_IncrementInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_increment = /** @type {((inputs?: Counter_Example_IncrementInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_IncrementInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_increment(inputs)
	return __fr.counter_example_increment(inputs)
});
/**
* | output |
* | --- |
* | "Save count" |
*
* @param {Counter_Example_SaveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_save = /** @type {((inputs?: Counter_Example_SaveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_SaveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_save(inputs)
	return __fr.counter_example_save(inputs)
});
/**
* | output |
* | --- |
* | "Saving…" |
*
* @param {Counter_Example_SavingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_saving = /** @type {((inputs?: Counter_Example_SavingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_SavingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_saving(inputs)
	return __fr.counter_example_saving(inputs)
});
/**
* | output |
* | --- |
* | "Could not save the count." |
*
* @param {Counter_Example_Save_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_save_failed = /** @type {((inputs?: Counter_Example_Save_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_Save_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_save_failed(inputs)
	return __fr.counter_example_save_failed(inputs)
});
/**
* | output |
* | --- |
* | "Saved count: {count}" |
*
* @param {Counter_Example_SavedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_saved = /** @type {((inputs: Counter_Example_SavedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_SavedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_saved(inputs)
	return __fr.counter_example_saved(inputs)
});
/**
* | output |
* | --- |
* | "No saved count yet." |
*
* @param {Counter_Example_Not_SavedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_not_saved = /** @type {((inputs?: Counter_Example_Not_SavedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_Not_SavedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_not_saved(inputs)
	return __fr.counter_example_not_saved(inputs)
});
/**
* | output |
* | --- |
* | "Loading saved count…" |
*
* @param {Counter_Example_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_loading = /** @type {((inputs?: Counter_Example_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_loading(inputs)
	return __fr.counter_example_loading(inputs)
});
/**
* | output |
* | --- |
* | "Could not load the saved count." |
*
* @param {Counter_Example_Read_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const counter_example_read_failed = /** @type {((inputs?: Counter_Example_Read_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Counter_Example_Read_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.counter_example_read_failed(inputs)
	return __fr.counter_example_read_failed(inputs)
});
/**
* | output |
* | --- |
* | "Counter" |
*
* @param {Adapter_Counter_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_counter_title = /** @type {((inputs?: Adapter_Counter_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Counter_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_counter_title(inputs)
	return __fr.adapter_counter_title(inputs)
});
/**
* | output |
* | --- |
* | "Mount" |
*
* @param {Adapter_Counter_MountInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_counter_mount = /** @type {((inputs?: Adapter_Counter_MountInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Counter_MountInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_counter_mount(inputs)
	return __fr.adapter_counter_mount(inputs)
});
/**
* | output |
* | --- |
* | "Unmount" |
*
* @param {Adapter_Counter_UnmountInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_counter_unmount = /** @type {((inputs?: Adapter_Counter_UnmountInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Counter_UnmountInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_counter_unmount(inputs)
	return __fr.adapter_counter_unmount(inputs)
});
/**
* | output |
* | --- |
* | "Inspect SolidJS" |
*
* @param {Adapter_Counter_Inspect_SolidInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_counter_inspect_solid = /** @type {((inputs?: Adapter_Counter_Inspect_SolidInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Counter_Inspect_SolidInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_counter_inspect_solid(inputs)
	return __fr.adapter_counter_inspect_solid(inputs)
});
/**
* | output |
* | --- |
* | "Project table" |
*
* @param {Adapter_Table_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_title = /** @type {((inputs?: Adapter_Table_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_title(inputs)
	return __fr.adapter_table_title(inputs)
});
/**
* | output |
* | --- |
* | "Virtualized table (1,000 rows)" |
*
* @param {Adapter_Table_Virtual_DemoInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_virtual_demo = /** @type {((inputs?: Adapter_Table_Virtual_DemoInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Virtual_DemoInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_virtual_demo(inputs)
	return __fr.adapter_table_virtual_demo(inputs)
});
/**
* | output |
* | --- |
* | "Search projects" |
*
* @param {Adapter_Table_SearchInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_search = /** @type {((inputs?: Adapter_Table_SearchInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_SearchInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_search(inputs)
	return __fr.adapter_table_search(inputs)
});
/**
* | output |
* | --- |
* | "No matching projects" |
*
* @param {Adapter_Table_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_empty = /** @type {((inputs?: Adapter_Table_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_empty(inputs)
	return __fr.adapter_table_empty(inputs)
});
/**
* | output |
* | --- |
* | "Project" |
*
* @param {Adapter_Table_ProjectInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_project = /** @type {((inputs?: Adapter_Table_ProjectInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ProjectInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_project(inputs)
	return __fr.adapter_table_project(inputs)
});
/**
* | output |
* | --- |
* | "Summary" |
*
* @param {Adapter_Table_SummaryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_summary = /** @type {((inputs?: Adapter_Table_SummaryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_SummaryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_summary(inputs)
	return __fr.adapter_table_summary(inputs)
});
/**
* | output |
* | --- |
* | "Status" |
*
* @param {Adapter_Table_StatusInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_status = /** @type {((inputs?: Adapter_Table_StatusInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_StatusInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_status(inputs)
	return __fr.adapter_table_status(inputs)
});
/**
* | output |
* | --- |
* | "Owner" |
*
* @param {Adapter_Table_OwnerInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_owner = /** @type {((inputs?: Adapter_Table_OwnerInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_OwnerInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_owner(inputs)
	return __fr.adapter_table_owner(inputs)
});
/**
* | output |
* | --- |
* | "Category" |
*
* @param {Adapter_Table_CategoryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_category = /** @type {((inputs?: Adapter_Table_CategoryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_CategoryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_category(inputs)
	return __fr.adapter_table_category(inputs)
});
/**
* | output |
* | --- |
* | "Updated" |
*
* @param {Adapter_Table_UpdatedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_updated = /** @type {((inputs?: Adapter_Table_UpdatedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_UpdatedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_updated(inputs)
	return __fr.adapter_table_updated(inputs)
});
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Adapter_Table_OpenInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_open = /** @type {((inputs?: Adapter_Table_OpenInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_OpenInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_open(inputs)
	return __fr.adapter_table_open(inputs)
});
/**
* | output |
* | --- |
* | "Edit" |
*
* @param {Adapter_Table_EditInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_edit = /** @type {((inputs?: Adapter_Table_EditInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_EditInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_edit(inputs)
	return __fr.adapter_table_edit(inputs)
});
/**
* | output |
* | --- |
* | "Archive" |
*
* @param {Adapter_Table_ArchiveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_archive = /** @type {((inputs?: Adapter_Table_ArchiveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ArchiveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_archive(inputs)
	return __fr.adapter_table_archive(inputs)
});
/**
* | output |
* | --- |
* | "Backlog" |
*
* @param {Adapter_Table_BacklogInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_backlog = /** @type {((inputs?: Adapter_Table_BacklogInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_BacklogInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_backlog(inputs)
	return __fr.adapter_table_backlog(inputs)
});
/**
* | output |
* | --- |
* | "In Progress" |
*
* @param {Adapter_Table_In_ProgressInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_in_progress = /** @type {((inputs?: Adapter_Table_In_ProgressInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_In_ProgressInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_in_progress(inputs)
	return __fr.adapter_table_in_progress(inputs)
});
/**
* | output |
* | --- |
* | "Review" |
*
* @param {Adapter_Table_ReviewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_review = /** @type {((inputs?: Adapter_Table_ReviewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ReviewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_review(inputs)
	return __fr.adapter_table_review(inputs)
});
/**
* | output |
* | --- |
* | "Filters" |
*
* @param {Adapter_Table_FiltersInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_filters = /** @type {((inputs?: Adapter_Table_FiltersInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_FiltersInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_filters(inputs)
	return __fr.adapter_table_filters(inputs)
});
/**
* | output |
* | --- |
* | "Contains" |
*
* @param {Adapter_Table_ContainsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_contains = /** @type {((inputs?: Adapter_Table_ContainsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ContainsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_contains(inputs)
	return __fr.adapter_table_contains(inputs)
});
/**
* | output |
* | --- |
* | "Equals" |
*
* @param {Adapter_Table_EqualsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_equals = /** @type {((inputs?: Adapter_Table_EqualsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_EqualsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_equals(inputs)
	return __fr.adapter_table_equals(inputs)
});
/**
* | output |
* | --- |
* | "Starts with" |
*
* @param {Adapter_Table_Starts_WithInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_starts_with = /** @type {((inputs?: Adapter_Table_Starts_WithInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Starts_WithInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_starts_with(inputs)
	return __fr.adapter_table_starts_with(inputs)
});
/**
* | output |
* | --- |
* | "Ends with" |
*
* @param {Adapter_Table_Ends_WithInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_ends_with = /** @type {((inputs?: Adapter_Table_Ends_WithInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Ends_WithInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_ends_with(inputs)
	return __fr.adapter_table_ends_with(inputs)
});
/**
* | output |
* | --- |
* | "At least" |
*
* @param {Adapter_Table_MinInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_min = /** @type {((inputs?: Adapter_Table_MinInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_MinInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_min(inputs)
	return __fr.adapter_table_min(inputs)
});
/**
* | output |
* | --- |
* | "At most" |
*
* @param {Adapter_Table_MaxInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_max = /** @type {((inputs?: Adapter_Table_MaxInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_MaxInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_max(inputs)
	return __fr.adapter_table_max(inputs)
});
/**
* | output |
* | --- |
* | "Any" |
*
* @param {Adapter_Table_AnyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_any = /** @type {((inputs?: Adapter_Table_AnyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_AnyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_any(inputs)
	return __fr.adapter_table_any(inputs)
});
/**
* | output |
* | --- |
* | "Sort" |
*
* @param {Adapter_Table_SortInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_sort = /** @type {((inputs?: Adapter_Table_SortInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_SortInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_sort(inputs)
	return __fr.adapter_table_sort(inputs)
});
/**
* | output |
* | --- |
* | "Clear sort" |
*
* @param {Adapter_Table_Clear_SortInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_clear_sort = /** @type {((inputs?: Adapter_Table_Clear_SortInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Clear_SortInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_clear_sort(inputs)
	return __fr.adapter_table_clear_sort(inputs)
});
/**
* | output |
* | --- |
* | "Columns" |
*
* @param {Adapter_Table_ColumnsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_columns = /** @type {((inputs?: Adapter_Table_ColumnsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ColumnsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_columns(inputs)
	return __fr.adapter_table_columns(inputs)
});
/**
* | output |
* | --- |
* | "Group by" |
*
* @param {Adapter_Table_Group_ByInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_group_by = /** @type {((inputs?: Adapter_Table_Group_ByInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Group_ByInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_group_by(inputs)
	return __fr.adapter_table_group_by(inputs)
});
/**
* | output |
* | --- |
* | "View" |
*
* @param {Adapter_Table_ViewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_view = /** @type {((inputs?: Adapter_Table_ViewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ViewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_view(inputs)
	return __fr.adapter_table_view(inputs)
});
/**
* | output |
* | --- |
* | "Table" |
*
* @param {Adapter_Table_GridInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_grid = /** @type {((inputs?: Adapter_Table_GridInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_GridInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_grid(inputs)
	return __fr.adapter_table_grid(inputs)
});
/**
* | output |
* | --- |
* | "Gallery" |
*
* @param {Adapter_Table_GalleryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_gallery = /** @type {((inputs?: Adapter_Table_GalleryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_GalleryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_gallery(inputs)
	return __fr.adapter_table_gallery(inputs)
});
/**
* | output |
* | --- |
* | "Export" |
*
* @param {Adapter_Table_ExportInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_export = /** @type {((inputs?: Adapter_Table_ExportInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ExportInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_export(inputs)
	return __fr.adapter_table_export(inputs)
});
/**
* | output |
* | --- |
* | "No projects in this group:" |
*
* @param {Adapter_Table_Empty_GroupInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_empty_group = /** @type {((inputs?: Adapter_Table_Empty_GroupInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Empty_GroupInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_empty_group(inputs)
	return __fr.adapter_table_empty_group(inputs)
});
/**
* | output |
* | --- |
* | "Select page" |
*
* @param {Adapter_Table_Select_PageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_select_page = /** @type {((inputs?: Adapter_Table_Select_PageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Select_PageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_select_page(inputs)
	return __fr.adapter_table_select_page(inputs)
});
/**
* | output |
* | --- |
* | "Move up" |
*
* @param {Adapter_Table_Move_UpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_move_up = /** @type {((inputs?: Adapter_Table_Move_UpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Move_UpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_move_up(inputs)
	return __fr.adapter_table_move_up(inputs)
});
/**
* | output |
* | --- |
* | "Move down" |
*
* @param {Adapter_Table_Move_DownInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_move_down = /** @type {((inputs?: Adapter_Table_Move_DownInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Move_DownInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_move_down(inputs)
	return __fr.adapter_table_move_down(inputs)
});
/**
* | output |
* | --- |
* | "Move to group" |
*
* @param {Adapter_Table_Move_ToInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_move_to = /** @type {((inputs?: Adapter_Table_Move_ToInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_Move_ToInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_move_to(inputs)
	return __fr.adapter_table_move_to(inputs)
});
/**
* | output |
* | --- |
* | "Score" |
*
* @param {Adapter_Table_ScoreInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_score = /** @type {((inputs?: Adapter_Table_ScoreInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ScoreInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_score(inputs)
	return __fr.adapter_table_score(inputs)
});
/**
* | output |
* | --- |
* | "Actions" |
*
* @param {Adapter_Table_ActionsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_actions = /** @type {((inputs?: Adapter_Table_ActionsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_ActionsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_actions(inputs)
	return __fr.adapter_table_actions(inputs)
});
/**
* | output |
* | --- |
* | "Select" |
*
* @param {Adapter_Table_SelectInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_select = /** @type {((inputs?: Adapter_Table_SelectInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_SelectInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_select(inputs)
	return __fr.adapter_table_select(inputs)
});
/**
* | output |
* | --- |
* | "Pagination" |
*
* @param {Adapter_Table_PaginationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_pagination = /** @type {((inputs?: Adapter_Table_PaginationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_PaginationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_pagination(inputs)
	return __fr.adapter_table_pagination(inputs)
});
/**
* | output |
* | --- |
* | "Previous" |
*
* @param {Adapter_Table_PreviousInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_previous = /** @type {((inputs?: Adapter_Table_PreviousInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_PreviousInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_previous(inputs)
	return __fr.adapter_table_previous(inputs)
});
/**
* | output |
* | --- |
* | "Next" |
*
* @param {Adapter_Table_NextInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_table_next = /** @type {((inputs?: Adapter_Table_NextInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Table_NextInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_table_next(inputs)
	return __fr.adapter_table_next(inputs)
});
/**
* | output |
* | --- |
* | "Task list" |
*
* @param {Adapter_Crud_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_title = /** @type {((inputs?: Adapter_Crud_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_title(inputs)
	return __fr.adapter_crud_title(inputs)
});
/**
* | output |
* | --- |
* | "Two views of one task API. Changes in one view appear in the other after a reload." |
*
* @param {Adapter_Crud_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_description = /** @type {((inputs?: Adapter_Crud_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_description(inputs)
	return __fr.adapter_crud_description(inputs)
});
/**
* | output |
* | --- |
* | "DevTools" |
*
* @param {Adapter_Crud_DevtoolsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_devtools = /** @type {((inputs?: Adapter_Crud_DevtoolsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_DevtoolsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_devtools(inputs)
	return __fr.adapter_crud_devtools(inputs)
});
/**
* | output |
* | --- |
* | "Inspect native" |
*
* @param {Adapter_Crud_Inspect_NativeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_inspect_native = /** @type {((inputs?: Adapter_Crud_Inspect_NativeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_Inspect_NativeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_inspect_native(inputs)
	return __fr.adapter_crud_inspect_native(inputs)
});
/**
* | output |
* | --- |
* | "Inspect React" |
*
* @param {Adapter_Crud_Inspect_ReactInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_inspect_react = /** @type {((inputs?: Adapter_Crud_Inspect_ReactInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_Inspect_ReactInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_inspect_react(inputs)
	return __fr.adapter_crud_inspect_react(inputs)
});
/**
* | output |
* | --- |
* | "Task title" |
*
* @param {Adapter_Crud_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_name = /** @type {((inputs?: Adapter_Crud_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_name(inputs)
	return __fr.adapter_crud_name(inputs)
});
/**
* | output |
* | --- |
* | "Add task" |
*
* @param {Adapter_Crud_SaveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_save = /** @type {((inputs?: Adapter_Crud_SaveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_SaveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_save(inputs)
	return __fr.adapter_crud_save(inputs)
});
/**
* | output |
* | --- |
* | "Delete" |
*
* @param {Adapter_Crud_RemoveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_remove = /** @type {((inputs?: Adapter_Crud_RemoveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_RemoveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_remove(inputs)
	return __fr.adapter_crud_remove(inputs)
});
/**
* | output |
* | --- |
* | "Complete" |
*
* @param {Adapter_Crud_CompleteInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_complete = /** @type {((inputs?: Adapter_Crud_CompleteInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_CompleteInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_complete(inputs)
	return __fr.adapter_crud_complete(inputs)
});
/**
* | output |
* | --- |
* | "Reopen" |
*
* @param {Adapter_Crud_ReopenInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_reopen = /** @type {((inputs?: Adapter_Crud_ReopenInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_ReopenInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_reopen(inputs)
	return __fr.adapter_crud_reopen(inputs)
});
/**
* | output |
* | --- |
* | "Loading tasks…" |
*
* @param {Adapter_Crud_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_loading = /** @type {((inputs?: Adapter_Crud_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_loading(inputs)
	return __fr.adapter_crud_loading(inputs)
});
/**
* | output |
* | --- |
* | "No tasks yet." |
*
* @param {Adapter_Crud_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_empty = /** @type {((inputs?: Adapter_Crud_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_empty(inputs)
	return __fr.adapter_crud_empty(inputs)
});
/**
* | output |
* | --- |
* | "Something went wrong." |
*
* @param {Adapter_Crud_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_failed = /** @type {((inputs?: Adapter_Crud_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_failed(inputs)
	return __fr.adapter_crud_failed(inputs)
});
/**
* | output |
* | --- |
* | "Enter a title between 1 and 80 characters." |
*
* @param {Adapter_Crud_InvalidInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const adapter_crud_invalid = /** @type {((inputs?: Adapter_Crud_InvalidInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adapter_Crud_InvalidInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.adapter_crud_invalid(inputs)
	return __fr.adapter_crud_invalid(inputs)
});
/**
* | output |
* | --- |
* | "Email language" |
*
* @param {Email_Editor_Demo_LocaleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_locale = /** @type {((inputs?: Email_Editor_Demo_LocaleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_LocaleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_locale(inputs)
	return __fr.email_editor_demo_locale(inputs)
});
/**
* | output |
* | --- |
* | "A local draft only — nothing is saved or sent. Format selected text, insert variables, and drag any element using its handle. The delivery preview uses sampl..." |
*
* @param {Email_Editor_Demo_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_help = /** @type {((inputs?: Email_Editor_Demo_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_help(inputs)
	return __fr.email_editor_demo_help(inputs)
});
/**
* | output |
* | --- |
* | "Message" |
*
* @param {Email_Editor_Demo_Rich_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_rich_label = /** @type {((inputs?: Email_Editor_Demo_Rich_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Rich_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_rich_label(inputs)
	return __fr.email_editor_demo_rich_label(inputs)
});
/**
* | output |
* | --- |
* | "Select a few words to format them. Insert a variable, paste plain text, or try undo and redo. Variables are atomic: one Backspace removes the entire chip." |
*
* @param {Email_Editor_Demo_Rich_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_rich_help = /** @type {((inputs?: Email_Editor_Demo_Rich_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Rich_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_rich_help(inputs)
	return __fr.email_editor_demo_rich_help(inputs)
});
/**
* | output |
* | --- |
* | "Your sign-in code for {appName}" |
*
* @param {Email_Editor_Demo_SubjectInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_subject = /** @type {((inputs: Email_Editor_Demo_SubjectInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_SubjectInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_subject(inputs)
	return __fr.email_editor_demo_subject(inputs)
});
/**
* | output |
* | --- |
* | "Welcome back. Your secure sign-in code is ready." |
*
* @param {Email_Editor_Demo_PreheaderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_preheader = /** @type {((inputs?: Email_Editor_Demo_PreheaderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_PreheaderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_preheader(inputs)
	return __fr.email_editor_demo_preheader(inputs)
});
/**
* | output |
* | --- |
* | "A little code. A warm welcome." |
*
* @param {Email_Editor_Demo_HeadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_heading = /** @type {((inputs?: Email_Editor_Demo_HeadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_HeadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_heading(inputs)
	return __fr.email_editor_demo_heading(inputs)
});
/**
* | output |
* | --- |
* | "Hi" |
*
* @param {Email_Editor_Demo_GreetingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_greeting = /** @type {((inputs?: Email_Editor_Demo_GreetingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_GreetingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_greeting(inputs)
	return __fr.email_editor_demo_greeting(inputs)
});
/**
* | output |
* | --- |
* | ", Use the code below to sign in to" |
*
* @param {Email_Editor_Demo_BodyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_body = /** @type {((inputs?: Email_Editor_Demo_BodyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_BodyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_body(inputs)
	return __fr.email_editor_demo_body(inputs)
});
/**
* | output |
* | --- |
* | ". It expires in 10 minutes. Never share it with anyone." |
*
* @param {Email_Editor_Demo_Body_EndInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_body_end = /** @type {((inputs?: Email_Editor_Demo_Body_EndInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Body_EndInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_body_end(inputs)
	return __fr.email_editor_demo_body_end(inputs)
});
/**
* | output |
* | --- |
* | "Didn't request this? You can safely ignore this email." |
*
* @param {Email_Editor_Demo_FooterInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_footer = /** @type {((inputs?: Email_Editor_Demo_FooterInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_FooterInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_footer(inputs)
	return __fr.email_editor_demo_footer(inputs)
});
/**
* | output |
* | --- |
* | "Open your account" |
*
* @param {Email_Editor_Demo_ActionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_action = /** @type {((inputs?: Email_Editor_Demo_ActionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_ActionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_action(inputs)
	return __fr.email_editor_demo_action(inputs)
});
/**
* | output |
* | --- |
* | "App name" |
*
* @param {Email_Editor_Demo_Brand_VariableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_brand_variable = /** @type {((inputs?: Email_Editor_Demo_Brand_VariableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Brand_VariableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_brand_variable(inputs)
	return __fr.email_editor_demo_brand_variable(inputs)
});
/**
* | output |
* | --- |
* | "First name" |
*
* @param {Email_Editor_Demo_User_VariableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_user_variable = /** @type {((inputs?: Email_Editor_Demo_User_VariableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_User_VariableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_user_variable(inputs)
	return __fr.email_editor_demo_user_variable(inputs)
});
/**
* | output |
* | --- |
* | "Sign-in code" |
*
* @param {Email_Editor_Demo_Code_VariableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_code_variable = /** @type {((inputs?: Email_Editor_Demo_Code_VariableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Code_VariableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_code_variable(inputs)
	return __fr.email_editor_demo_code_variable(inputs)
});
/**
* | output |
* | --- |
* | "Account URL" |
*
* @param {Email_Editor_Demo_Url_VariableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_url_variable = /** @type {((inputs?: Email_Editor_Demo_Url_VariableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Url_VariableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_url_variable(inputs)
	return __fr.email_editor_demo_url_variable(inputs)
});
/**
* | output |
* | --- |
* | "Rendering the delivery preview…" |
*
* @param {Email_Editor_Demo_Preview_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_preview_loading = /** @type {((inputs?: Email_Editor_Demo_Preview_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Preview_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_preview_loading(inputs)
	return __fr.email_editor_demo_preview_loading(inputs)
});
/**
* | output |
* | --- |
* | "Preview unavailable. Check the document and its variables; the last valid preview stays visible." |
*
* @param {Email_Editor_Demo_Preview_ErrorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_preview_error = /** @type {((inputs?: Email_Editor_Demo_Preview_ErrorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Preview_ErrorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_preview_error(inputs)
	return __fr.email_editor_demo_preview_error(inputs)
});
/**
* | output |
* | --- |
* | "Delivery preview" |
*
* @param {Email_Editor_Demo_DeliveryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_delivery = /** @type {((inputs?: Email_Editor_Demo_DeliveryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_DeliveryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_delivery(inputs)
	return __fr.email_editor_demo_delivery(inputs)
});
/**
* | output |
* | --- |
* | "Plain-text version" |
*
* @param {Email_Editor_Demo_TextInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_text = /** @type {((inputs?: Email_Editor_Demo_TextInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_TextInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_text(inputs)
	return __fr.email_editor_demo_text(inputs)
});
/**
* | output |
* | --- |
* | "Subject" |
*
* @param {Email_Editor_Demo_Subject_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_subject_label = /** @type {((inputs?: Email_Editor_Demo_Subject_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Subject_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_subject_label(inputs)
	return __fr.email_editor_demo_subject_label(inputs)
});
/**
* | output |
* | --- |
* | "Preview text" |
*
* @param {Email_Editor_Demo_Preheader_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_preheader_label = /** @type {((inputs?: Email_Editor_Demo_Preheader_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_Preheader_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_preheader_label(inputs)
	return __fr.email_editor_demo_preheader_label(inputs)
});
/**
* | output |
* | --- |
* | "Document data" |
*
* @param {Email_Editor_Demo_DataInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const email_editor_demo_data = /** @type {((inputs?: Email_Editor_Demo_DataInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Email_Editor_Demo_DataInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.email_editor_demo_data(inputs)
	return __fr.email_editor_demo_data(inputs)
});
/**
* | output |
* | --- |
* | "Preferred time" |
*
* @param {Time_Picker_Demo_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const time_picker_demo_label = /** @type {((inputs?: Time_Picker_Demo_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Time_Picker_Demo_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.time_picker_demo_label(inputs)
	return __fr.time_picker_demo_label(inputs)
});
/**
* | output |
* | --- |
* | "Edit the time directly or use the clock menu. The 24-hour toggle changes the menu, not the browser’s input format. This example accepts 09:00–17:30, without ..." |
*
* @param {Time_Picker_Demo_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const time_picker_demo_help = /** @type {((inputs?: Time_Picker_Demo_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Time_Picker_Demo_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.time_picker_demo_help(inputs)
	return __fr.time_picker_demo_help(inputs)
});
/**
* | output |
* | --- |
* | "24-hour menu" |
*
* @param {Time_Picker_Demo_24_HourInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const time_picker_demo_24_hour = /** @type {((inputs?: Time_Picker_Demo_24_HourInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Time_Picker_Demo_24_HourInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.time_picker_demo_24_hour(inputs)
	return __fr.time_picker_demo_24_hour(inputs)
});
/**
* | output |
* | --- |
* | "Preferred date" |
*
* @param {Date_Picker_Demo_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const date_picker_demo_label = /** @type {((inputs?: Date_Picker_Demo_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Date_Picker_Demo_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.date_picker_demo_label(inputs)
	return __fr.date_picker_demo_label(inputs)
});
/**
* | output |
* | --- |
* | "Open the calendar to see today highlighted, or type a date as YYYY-MM-DD. The value is stored without a time or time zone." |
*
* @param {Date_Picker_Demo_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const date_picker_demo_help = /** @type {((inputs?: Date_Picker_Demo_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Date_Picker_Demo_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.date_picker_demo_help(inputs)
	return __fr.date_picker_demo_help(inputs)
});
/**
* | output |
* | --- |
* | "Gender (optional)" |
*
* @param {Custom_Select_Demo_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_label = /** @type {((inputs?: Custom_Select_Demo_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_label(inputs)
	return __fr.custom_select_demo_label(inputs)
});
/**
* | output |
* | --- |
* | "Choose Other to describe yourself in your own words. These options are an example, not a built-in list. Nothing is saved." |
*
* @param {Custom_Select_Demo_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_help = /** @type {((inputs?: Custom_Select_Demo_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_help(inputs)
	return __fr.custom_select_demo_help(inputs)
});
/**
* | output |
* | --- |
* | "Woman" |
*
* @param {Custom_Select_Demo_WomanInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_woman = /** @type {((inputs?: Custom_Select_Demo_WomanInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_WomanInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_woman(inputs)
	return __fr.custom_select_demo_woman(inputs)
});
/**
* | output |
* | --- |
* | "Man" |
*
* @param {Custom_Select_Demo_ManInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_man = /** @type {((inputs?: Custom_Select_Demo_ManInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_ManInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_man(inputs)
	return __fr.custom_select_demo_man(inputs)
});
/**
* | output |
* | --- |
* | "Non-binary" |
*
* @param {Custom_Select_Demo_NonbinaryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_nonbinary = /** @type {((inputs?: Custom_Select_Demo_NonbinaryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_NonbinaryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_nonbinary(inputs)
	return __fr.custom_select_demo_nonbinary(inputs)
});
/**
* | output |
* | --- |
* | "Other (self-describe)" |
*
* @param {Custom_Select_Demo_OtherInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_other = /** @type {((inputs?: Custom_Select_Demo_OtherInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_OtherInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_other(inputs)
	return __fr.custom_select_demo_other(inputs)
});
/**
* | output |
* | --- |
* | "Describe your gender" |
*
* @param {Custom_Select_Demo_Custom_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_custom_label = /** @type {((inputs?: Custom_Select_Demo_Custom_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_Custom_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_custom_label(inputs)
	return __fr.custom_select_demo_custom_label(inputs)
});
/**
* | output |
* | --- |
* | "Prefer not to say" |
*
* @param {Custom_Select_Demo_UndisclosedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const custom_select_demo_undisclosed = /** @type {((inputs?: Custom_Select_Demo_UndisclosedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Custom_Select_Demo_UndisclosedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.custom_select_demo_undisclosed(inputs)
	return __fr.custom_select_demo_undisclosed(inputs)
});
/**
* | output |
* | --- |
* | "Success toast" |
*
* @param {Toast_Demo_SuccessInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_success = /** @type {((inputs?: Toast_Demo_SuccessInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_SuccessInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_success(inputs)
	return __fr.toast_demo_success(inputs)
});
/**
* | output |
* | --- |
* | "Changes saved" |
*
* @param {Toast_Demo_SavedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_saved = /** @type {((inputs?: Toast_Demo_SavedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_SavedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_saved(inputs)
	return __fr.toast_demo_saved(inputs)
});
/**
* | output |
* | --- |
* | "Info toast" |
*
* @param {Toast_Demo_InfoInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_info = /** @type {((inputs?: Toast_Demo_InfoInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_InfoInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_info(inputs)
	return __fr.toast_demo_info(inputs)
});
/**
* | output |
* | --- |
* | "A new update is available" |
*
* @param {Toast_Demo_Info_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_info_title = /** @type {((inputs?: Toast_Demo_Info_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Info_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_info_title(inputs)
	return __fr.toast_demo_info_title(inputs)
});
/**
* | output |
* | --- |
* | "Warning toast" |
*
* @param {Toast_Demo_WarningInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_warning = /** @type {((inputs?: Toast_Demo_WarningInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_WarningInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_warning(inputs)
	return __fr.toast_demo_warning(inputs)
});
/**
* | output |
* | --- |
* | "Your session will expire soon" |
*
* @param {Toast_Demo_Warning_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_warning_title = /** @type {((inputs?: Toast_Demo_Warning_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Warning_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_warning_title(inputs)
	return __fr.toast_demo_warning_title(inputs)
});
/**
* | output |
* | --- |
* | "Error toast" |
*
* @param {Toast_Demo_ErrorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_error = /** @type {((inputs?: Toast_Demo_ErrorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_ErrorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_error(inputs)
	return __fr.toast_demo_error(inputs)
});
/**
* | output |
* | --- |
* | "The action could not be completed" |
*
* @param {Toast_Demo_Error_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_error_title = /** @type {((inputs?: Toast_Demo_Error_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Error_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_error_title(inputs)
	return __fr.toast_demo_error_title(inputs)
});
/**
* | output |
* | --- |
* | "This is a local demonstration. No data was changed." |
*
* @param {Toast_Demo_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_description = /** @type {((inputs?: Toast_Demo_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_description(inputs)
	return __fr.toast_demo_description(inputs)
});
/**
* | output |
* | --- |
* | "Toast with action" |
*
* @param {Toast_Demo_ActionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_action = /** @type {((inputs?: Toast_Demo_ActionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_ActionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_action(inputs)
	return __fr.toast_demo_action(inputs)
});
/**
* | output |
* | --- |
* | "Sample item removed" |
*
* @param {Toast_Demo_Action_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_action_title = /** @type {((inputs?: Toast_Demo_Action_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Action_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_action_title(inputs)
	return __fr.toast_demo_action_title(inputs)
});
/**
* | output |
* | --- |
* | "Undo" |
*
* @param {Toast_Demo_UndoInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_undo = /** @type {((inputs?: Toast_Demo_UndoInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_UndoInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_undo(inputs)
	return __fr.toast_demo_undo(inputs)
});
/**
* | output |
* | --- |
* | "Sample item restored" |
*
* @param {Toast_Demo_RestoredInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_restored = /** @type {((inputs?: Toast_Demo_RestoredInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_RestoredInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_restored(inputs)
	return __fr.toast_demo_restored(inputs)
});
/**
* | output |
* | --- |
* | "Start loading toast" |
*
* @param {Toast_Demo_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_loading = /** @type {((inputs?: Toast_Demo_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_loading(inputs)
	return __fr.toast_demo_loading(inputs)
});
/**
* | output |
* | --- |
* | "Preparing the sample export…" |
*
* @param {Toast_Demo_Loading_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_loading_title = /** @type {((inputs?: Toast_Demo_Loading_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Loading_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_loading_title(inputs)
	return __fr.toast_demo_loading_title(inputs)
});
/**
* | output |
* | --- |
* | "Finish sample export" |
*
* @param {Toast_Demo_CompleteInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_complete = /** @type {((inputs?: Toast_Demo_CompleteInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_CompleteInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_complete(inputs)
	return __fr.toast_demo_complete(inputs)
});
/**
* | output |
* | --- |
* | "Sample export ready" |
*
* @param {Toast_Demo_Complete_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_complete_title = /** @type {((inputs?: Toast_Demo_Complete_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Complete_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_complete_title(inputs)
	return __fr.toast_demo_complete_title(inputs)
});
/**
* | output |
* | --- |
* | "Dismiss all" |
*
* @param {Toast_Demo_ClearInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_clear = /** @type {((inputs?: Toast_Demo_ClearInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_ClearInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_clear(inputs)
	return __fr.toast_demo_clear(inputs)
});
/**
* | output |
* | --- |
* | "Toasts appear at the selected screen position. Hover or focus to pause dismissal. Press F6, then Tab to navigate notifications." |
*
* @param {Toast_Demo_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_help = /** @type {((inputs?: Toast_Demo_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_help(inputs)
	return __fr.toast_demo_help(inputs)
});
/**
* | output |
* | --- |
* | "Toast position" |
*
* @param {Toast_Demo_PositionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_position = /** @type {((inputs?: Toast_Demo_PositionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_PositionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_position(inputs)
	return __fr.toast_demo_position(inputs)
});
/**
* | output |
* | --- |
* | "Top left" |
*
* @param {Toast_Demo_Top_LeftInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_top_left = /** @type {((inputs?: Toast_Demo_Top_LeftInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Top_LeftInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_top_left(inputs)
	return __fr.toast_demo_top_left(inputs)
});
/**
* | output |
* | --- |
* | "Top center" |
*
* @param {Toast_Demo_Top_CenterInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_top_center = /** @type {((inputs?: Toast_Demo_Top_CenterInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Top_CenterInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_top_center(inputs)
	return __fr.toast_demo_top_center(inputs)
});
/**
* | output |
* | --- |
* | "Top right" |
*
* @param {Toast_Demo_Top_RightInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_top_right = /** @type {((inputs?: Toast_Demo_Top_RightInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Top_RightInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_top_right(inputs)
	return __fr.toast_demo_top_right(inputs)
});
/**
* | output |
* | --- |
* | "Bottom left" |
*
* @param {Toast_Demo_Bottom_LeftInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_bottom_left = /** @type {((inputs?: Toast_Demo_Bottom_LeftInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Bottom_LeftInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_bottom_left(inputs)
	return __fr.toast_demo_bottom_left(inputs)
});
/**
* | output |
* | --- |
* | "Bottom center" |
*
* @param {Toast_Demo_Bottom_CenterInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_bottom_center = /** @type {((inputs?: Toast_Demo_Bottom_CenterInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Bottom_CenterInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_bottom_center(inputs)
	return __fr.toast_demo_bottom_center(inputs)
});
/**
* | output |
* | --- |
* | "Bottom right" |
*
* @param {Toast_Demo_Bottom_RightInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const toast_demo_bottom_right = /** @type {((inputs?: Toast_Demo_Bottom_RightInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Toast_Demo_Bottom_RightInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.toast_demo_bottom_right(inputs)
	return __fr.toast_demo_bottom_right(inputs)
});
/**
* | output |
* | --- |
* | "Every hour" |
*
* @param {Cron_Example_HourlyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const cron_example_hourly = /** @type {((inputs?: Cron_Example_HourlyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Cron_Example_HourlyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.cron_example_hourly(inputs)
	return __fr.cron_example_hourly(inputs)
});
/**
* | output |
* | --- |
* | "Daily at 09:00" |
*
* @param {Cron_Example_DailyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const cron_example_daily = /** @type {((inputs?: Cron_Example_DailyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Cron_Example_DailyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.cron_example_daily(inputs)
	return __fr.cron_example_daily(inputs)
});
/**
* | output |
* | --- |
* | "Weekdays at 09:00" |
*
* @param {Cron_Example_WeekdaysInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const cron_example_weekdays = /** @type {((inputs?: Cron_Example_WeekdaysInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Cron_Example_WeekdaysInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.cron_example_weekdays(inputs)
	return __fr.cron_example_weekdays(inputs)
});
/**
* | output |
* | --- |
* | "Try an example schedule. These buttons are part of this demo only." |
*
* @param {Cron_Examples_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const cron_examples_help = /** @type {((inputs?: Cron_Examples_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Cron_Examples_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.cron_examples_help(inputs)
	return __fr.cron_examples_help(inputs)
});
/**
* | output |
* | --- |
* | "Preferred time zone" |
*
* @param {New_Components_TimezoneInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_timezone = /** @type {((inputs?: New_Components_TimezoneInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_TimezoneInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_timezone(inputs)
	return __fr.new_components_timezone(inputs)
});
/**
* | output |
* | --- |
* | "This example shows North American time zones. Developers can configure another continent or all zones in code. Search a city, name or UTC offset; local times..." |
*
* @param {New_Components_Timezone_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_timezone_help = /** @type {((inputs?: New_Components_Timezone_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Timezone_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_timezone_help(inputs)
	return __fr.new_components_timezone_help(inputs)
});
/**
* | output |
* | --- |
* | "Crop example image" |
*
* @param {New_Components_CropInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_crop = /** @type {((inputs?: New_Components_CropInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_CropInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_crop(inputs)
	return __fr.new_components_crop(inputs)
});
/**
* | output |
* | --- |
* | "Exported PNG preview" |
*
* @param {New_Components_Crop_ResultInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_crop_result = /** @type {((inputs?: New_Components_Crop_ResultInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Crop_ResultInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_crop_result(inputs)
	return __fr.new_components_crop_result(inputs)
});
/**
* | output |
* | --- |
* | "Drag an item by its grip to change the order. You can also focus a grip and use Arrow Up, Arrow Down, Home or End. Changes stay local to this example." |
*
* @param {Interactions_Reorder_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_reorder_help = /** @type {((inputs?: Interactions_Reorder_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Reorder_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_reorder_help(inputs)
	return __fr.interactions_reorder_help(inputs)
});
/**
* | output |
* | --- |
* | "Simulate a failed action" |
*
* @param {Interactions_Simulate_FailureInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_simulate_failure = /** @type {((inputs?: Interactions_Simulate_FailureInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Simulate_FailureInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_simulate_failure(inputs)
	return __fr.interactions_simulate_failure(inputs)
});
/**
* | output |
* | --- |
* | "Run example action" |
*
* @param {Interactions_Run_ActionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_run_action = /** @type {((inputs?: Interactions_Run_ActionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Run_ActionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_run_action(inputs)
	return __fr.interactions_run_action(inputs)
});
/**
* | output |
* | --- |
* | "Local demonstration only. No records are created, changed or deleted on a server." |
*
* @param {Interactions_Local_OnlyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_local_only = /** @type {((inputs?: Interactions_Local_OnlyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Local_OnlyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_local_only(inputs)
	return __fr.interactions_local_only(inputs)
});
/**
* | output |
* | --- |
* | "Demo complete. No request was sent." |
*
* @param {Support_Preview_SuccessInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const support_preview_success = /** @type {((inputs?: Support_Preview_SuccessInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Support_Preview_SuccessInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.support_preview_success(inputs)
	return __fr.support_preview_success(inputs)
});
/**
* | output |
* | --- |
* | "Could not load the dialog previews." |
*
* @param {Support_Preview_Load_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const support_preview_load_failed = /** @type {((inputs?: Support_Preview_Load_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Support_Preview_Load_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.support_preview_load_failed(inputs)
	return __fr.support_preview_load_failed(inputs)
});
/**
* | output |
* | --- |
* | "Primary" |
*
* @param {Button_Preview_PrimaryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_primary = /** @type {((inputs?: Button_Preview_PrimaryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_PrimaryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_primary(inputs)
	return __fr.button_preview_primary(inputs)
});
/**
* | output |
* | --- |
* | "Outline" |
*
* @param {Button_Preview_OutlineInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_outline = /** @type {((inputs?: Button_Preview_OutlineInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_OutlineInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_outline(inputs)
	return __fr.button_preview_outline(inputs)
});
/**
* | output |
* | --- |
* | "Ghost" |
*
* @param {Button_Preview_GhostInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_ghost = /** @type {((inputs?: Button_Preview_GhostInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_GhostInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_ghost(inputs)
	return __fr.button_preview_ghost(inputs)
});
/**
* | output |
* | --- |
* | "Destructive" |
*
* @param {Button_Preview_DestructiveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_destructive = /** @type {((inputs?: Button_Preview_DestructiveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_DestructiveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_destructive(inputs)
	return __fr.button_preview_destructive(inputs)
});
/**
* | output |
* | --- |
* | "Effect UI · Native" |
*
* @param {Button_Preview_Native_PlatformInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_native_platform = /** @type {((inputs?: Button_Preview_Native_PlatformInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_Native_PlatformInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_native_platform(inputs)
	return __fr.button_preview_native_platform(inputs)
});
/**
* | output |
* | --- |
* | "Preview not available." |
*
* @param {Button_Preview_Native_NoteInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_native_note = /** @type {((inputs?: Button_Preview_Native_NoteInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_Native_NoteInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_native_note(inputs)
	return __fr.button_preview_native_note(inputs)
});
/**
* | output |
* | --- |
* | "Install the Native Button from the Package tab. The shadcn command installs the web renderers only." |
*
* @param {Button_Preview_Native_Package_OnlyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_native_package_only = /** @type {((inputs?: Button_Preview_Native_Package_OnlyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_Native_Package_OnlyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_native_package_only(inputs)
	return __fr.button_preview_native_package_only(inputs)
});
/**
* | output |
* | --- |
* | "Disabled" |
*
* @param {Button_Preview_DisabledInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_disabled = /** @type {((inputs?: Button_Preview_DisabledInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_DisabledInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_disabled(inputs)
	return __fr.button_preview_disabled(inputs)
});
/**
* | output |
* | --- |
* | "Could not load the button preview." |
*
* @param {Button_Preview_Load_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const button_preview_load_failed = /** @type {((inputs?: Button_Preview_Load_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Button_Preview_Load_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.button_preview_load_failed(inputs)
	return __fr.button_preview_load_failed(inputs)
});
/**
* | output |
* | --- |
* | "Open dialog" |
*
* @param {Dialog_Preview_OpenInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const dialog_preview_open = /** @type {((inputs?: Dialog_Preview_OpenInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Dialog_Preview_OpenInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.dialog_preview_open(inputs)
	return __fr.dialog_preview_open(inputs)
});
/**
* | output |
* | --- |
* | "Close" |
*
* @param {Dialog_Preview_CloseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const dialog_preview_close = /** @type {((inputs?: Dialog_Preview_CloseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Dialog_Preview_CloseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.dialog_preview_close(inputs)
	return __fr.dialog_preview_close(inputs)
});
/**
* | output |
* | --- |
* | "About this preview" |
*
* @param {Dialog_Preview_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const dialog_preview_title = /** @type {((inputs?: Dialog_Preview_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Dialog_Preview_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.dialog_preview_title(inputs)
	return __fr.dialog_preview_title(inputs)
});
/**
* | output |
* | --- |
* | "Press Escape or use the Close button to dismiss." |
*
* @param {Dialog_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const dialog_preview_description = /** @type {((inputs?: Dialog_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Dialog_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.dialog_preview_description(inputs)
	return __fr.dialog_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Could not load the dialog preview." |
*
* @param {Dialog_Preview_Load_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const dialog_preview_load_failed = /** @type {((inputs?: Dialog_Preview_Load_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Dialog_Preview_Load_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.dialog_preview_load_failed(inputs)
	return __fr.dialog_preview_load_failed(inputs)
});
/**
* | output |
* | --- |
* | "Email address" |
*
* @param {Field_Preview_EmailInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const field_preview_email = /** @type {((inputs?: Field_Preview_EmailInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Field_Preview_EmailInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.field_preview_email(inputs)
	return __fr.field_preview_email(inputs)
});
/**
* | output |
* | --- |
* | "Message" |
*
* @param {Field_Preview_MessageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const field_preview_message = /** @type {((inputs?: Field_Preview_MessageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Field_Preview_MessageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.field_preview_message(inputs)
	return __fr.field_preview_message(inputs)
});
/**
* | output |
* | --- |
* | "Tell us what you’d like help with." |
*
* @param {Field_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const field_preview_description = /** @type {((inputs?: Field_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Field_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.field_preview_description(inputs)
	return __fr.field_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Could not load the field preview." |
*
* @param {Field_Preview_Load_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const field_preview_load_failed = /** @type {((inputs?: Field_Preview_Load_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Field_Preview_Load_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.field_preview_load_failed(inputs)
	return __fr.field_preview_load_failed(inputs)
});
/**
* | output |
* | --- |
* | "Enter a sample message and select Send message to see the confirmation. Nothing is sent or saved." |
*
* @param {Support_Preview_Local_OnlyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const support_preview_local_only = /** @type {((inputs?: Support_Preview_Local_OnlyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Support_Preview_Local_OnlyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.support_preview_local_only(inputs)
	return __fr.support_preview_local_only(inputs)
});
/**
* | output |
* | --- |
* | "Feedback" |
*
* @param {Support_FeedbackInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const support_feedback = /** @type {((inputs?: Support_FeedbackInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Support_FeedbackInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.support_feedback(inputs)
	return __fr.support_feedback(inputs)
});
/**
* | output |
* | --- |
* | "Enter a message of 5,000 characters or fewer." |
*
* @param {Support_Invalid_MessageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const support_invalid_message = /** @type {((inputs?: Support_Invalid_MessageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Support_Invalid_MessageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.support_invalid_message(inputs)
	return __fr.support_invalid_message(inputs)
});
/**
* | output |
* | --- |
* | "Enter a valid reply email address." |
*
* @param {Support_Invalid_Reply_EmailInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const support_invalid_reply_email = /** @type {((inputs?: Support_Invalid_Reply_EmailInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Support_Invalid_Reply_EmailInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.support_invalid_reply_email(inputs)
	return __fr.support_invalid_reply_email(inputs)
});
/**
* | output |
* | --- |
* | "Delete example workspace" |
*
* @param {Interactions_Delete_ExampleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_delete_example = /** @type {((inputs?: Interactions_Delete_ExampleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Delete_ExampleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_delete_example(inputs)
	return __fr.interactions_delete_example(inputs)
});
/**
* | output |
* | --- |
* | "Delete this example workspace?" |
*
* @param {Interactions_Delete_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_delete_title = /** @type {((inputs?: Interactions_Delete_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Delete_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_delete_title(inputs)
	return __fr.interactions_delete_title(inputs)
});
/**
* | output |
* | --- |
* | "Type DELETE to try the confirmation flow. This example does not delete any real data." |
*
* @param {Interactions_Delete_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_delete_description = /** @type {((inputs?: Interactions_Delete_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Delete_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_delete_description(inputs)
	return __fr.interactions_delete_description(inputs)
});
/**
* | output |
* | --- |
* | "Example action completed. No real data was deleted." |
*
* @param {Interactions_Deleted_ExampleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_deleted_example = /** @type {((inputs?: Interactions_Deleted_ExampleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Deleted_ExampleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_deleted_example(inputs)
	return __fr.interactions_deleted_example(inputs)
});
/**
* | output |
* | --- |
* | "Project name" |
*
* @param {Interactions_Project_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_project_name = /** @type {((inputs?: Interactions_Project_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Project_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_project_name(inputs)
	return __fr.interactions_project_name(inputs)
});
/**
* | output |
* | --- |
* | "Edit the name, then save with Enter or cancel with Escape. Failed saves keep the draft. The example rejects blank names and stores nothing on a server." |
*
* @param {Interactions_Edit_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_edit_help = /** @type {((inputs?: Interactions_Edit_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Edit_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_edit_help(inputs)
	return __fr.interactions_edit_help(inputs)
});
/**
* | output |
* | --- |
* | "Save example draft" |
*
* @param {Interactions_Save_LocallyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_save_locally = /** @type {((inputs?: Interactions_Save_LocallyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Save_LocallyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_save_locally(inputs)
	return __fr.interactions_save_locally(inputs)
});
/**
* | output |
* | --- |
* | "Try leaving this page" |
*
* @param {Interactions_Try_LeavingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_try_leaving = /** @type {((inputs?: Interactions_Try_LeavingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Try_LeavingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_try_leaving(inputs)
	return __fr.interactions_try_leaving(inputs)
});
/**
* | output |
* | --- |
* | "Unsaved changes" |
*
* @param {Interactions_UnsavedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_unsaved = /** @type {((inputs?: Interactions_UnsavedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_UnsavedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_unsaved(inputs)
	return __fr.interactions_unsaved(inputs)
});
/**
* | output |
* | --- |
* | "No unsaved changes" |
*
* @param {Interactions_SavedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_saved = /** @type {((inputs?: Interactions_SavedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_SavedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_saved(inputs)
	return __fr.interactions_saved(inputs)
});
/**
* | output |
* | --- |
* | "Change the name, then follow the link or a sidebar item. Keep editing cancels navigation; Leave page discards this local draft. Browser-close protection is a..." |
*
* @param {Interactions_Guard_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_guard_help = /** @type {((inputs?: Interactions_Guard_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Guard_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_guard_help(inputs)
	return __fr.interactions_guard_help(inputs)
});
/**
* | output |
* | --- |
* | "Toggle content" |
*
* @param {Interactions_Toggle_ContentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_toggle_content = /** @type {((inputs?: Interactions_Toggle_ContentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Toggle_ContentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_toggle_content(inputs)
	return __fr.interactions_toggle_content(inputs)
});
/**
* | output |
* | --- |
* | "This content stays visible during server rendering. Exiting content becomes inert immediately, then unmounts after its transition." |
*
* @param {Interactions_Presence_ContentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_presence_content = /** @type {((inputs?: Interactions_Presence_ContentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Presence_ContentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_presence_content(inputs)
	return __fr.interactions_presence_content(inputs)
});
/**
* | output |
* | --- |
* | "Motion respects your system’s reduced-motion preference. No animation is required to access the content." |
*
* @param {Interactions_Motion_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_motion_help = /** @type {((inputs?: Interactions_Motion_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Motion_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_motion_help(inputs)
	return __fr.interactions_motion_help(inputs)
});
/**
* | output |
* | --- |
* | "Change content height" |
*
* @param {Interactions_Resize_ContentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_resize_content = /** @type {((inputs?: Interactions_Resize_ContentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Resize_ContentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_resize_content(inputs)
	return __fr.interactions_resize_content(inputs)
});
/**
* | output |
* | --- |
* | "The container follows its content height." |
*
* @param {Interactions_Height_SummaryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_height_summary = /** @type {((inputs?: Interactions_Height_SummaryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Height_SummaryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_height_summary(inputs)
	return __fr.interactions_height_summary(inputs)
});
/**
* | output |
* | --- |
* | "There is no hardcoded expanded height. ResizeObserver measures the inner content, including changes caused by wrapping text, loading images or live data. Red..." |
*
* @param {Interactions_Height_DetailsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_height_details = /** @type {((inputs?: Interactions_Height_DetailsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Height_DetailsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_height_details(inputs)
	return __fr.interactions_height_details(inputs)
});
/**
* | output |
* | --- |
* | "Add item" |
*
* @param {Interactions_Add_ItemInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_add_item = /** @type {((inputs?: Interactions_Add_ItemInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Add_ItemInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_add_item(inputs)
	return __fr.interactions_add_item(inputs)
});
/**
* | output |
* | --- |
* | "Reverse order" |
*
* @param {Interactions_Reverse_ItemsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_reverse_items = /** @type {((inputs?: Interactions_Reverse_ItemsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Reverse_ItemsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_reverse_items(inputs)
	return __fr.interactions_reverse_items(inputs)
});
/**
* | output |
* | --- |
* | "Example items" |
*
* @param {Interactions_Example_ListInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_example_list = /** @type {((inputs?: Interactions_Example_ListInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Example_ListInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_example_list(inputs)
	return __fr.interactions_example_list(inputs)
});
/**
* | output |
* | --- |
* | "Item {count}" |
*
* @param {Interactions_ItemInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_item = /** @type {((inputs: Interactions_ItemInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_ItemInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_item(inputs)
	return __fr.interactions_item(inputs)
});
/**
* | output |
* | --- |
* | "Remove item {count}" |
*
* @param {Interactions_Remove_ItemInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_remove_item = /** @type {((inputs: Interactions_Remove_ItemInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Remove_ItemInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_remove_item(inputs)
	return __fr.interactions_remove_item(inputs)
});
/**
* | output |
* | --- |
* | "Remove" |
*
* @param {Interactions_RemoveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_remove = /** @type {((inputs?: Interactions_RemoveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_RemoveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_remove(inputs)
	return __fr.interactions_remove(inputs)
});
/**
* | output |
* | --- |
* | "Example total" |
*
* @param {Interactions_Example_TotalInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_example_total = /** @type {((inputs?: Interactions_Example_TotalInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_Example_TotalInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_example_total(inputs)
	return __fr.interactions_example_total(inputs)
});
/**
* | output |
* | --- |
* | "Increase total" |
*
* @param {Interactions_IncreaseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_increase = /** @type {((inputs?: Interactions_IncreaseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_IncreaseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_increase(inputs)
	return __fr.interactions_increase(inputs)
});
/**
* | output |
* | --- |
* | "Reset" |
*
* @param {Interactions_ResetInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const interactions_reset = /** @type {((inputs?: Interactions_ResetInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Interactions_ResetInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.interactions_reset(inputs)
	return __fr.interactions_reset(inputs)
});
/**
* | output |
* | --- |
* | "Preview" |
*
* @param {Registry_Docs_PreviewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_preview = /** @type {((inputs?: Registry_Docs_PreviewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_PreviewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_preview(inputs)
	return __fr.registry_docs_preview(inputs)
});
/**
* | output |
* | --- |
* | "Installation" |
*
* @param {Registry_Docs_InstallationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_installation = /** @type {((inputs?: Registry_Docs_InstallationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_InstallationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_installation(inputs)
	return __fr.registry_docs_installation(inputs)
});
/**
* | output |
* | --- |
* | "Platform" |
*
* @param {Registry_Docs_PlatformInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_platform = /** @type {((inputs?: Registry_Docs_PlatformInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_PlatformInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_platform(inputs)
	return __fr.registry_docs_platform(inputs)
});
/**
* | output |
* | --- |
* | "React" |
*
* @param {Registry_Docs_Platform_ReactInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_platform_react = /** @type {((inputs?: Registry_Docs_Platform_ReactInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Platform_ReactInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_platform_react(inputs)
	return __fr.registry_docs_platform_react(inputs)
});
/**
* | output |
* | --- |
* | "Effect UI · HTML" |
*
* @param {Registry_Docs_Platform_HtmlInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_platform_html = /** @type {((inputs?: Registry_Docs_Platform_HtmlInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Platform_HtmlInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_platform_html(inputs)
	return __fr.registry_docs_platform_html(inputs)
});
/**
* | output |
* | --- |
* | "Usage" |
*
* @param {Registry_Docs_UsageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_usage = /** @type {((inputs?: Registry_Docs_UsageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_UsageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_usage(inputs)
	return __fr.registry_docs_usage(inputs)
});
/**
* | output |
* | --- |
* | "Package" |
*
* @param {Registry_Docs_Install_PackageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_install_package = /** @type {((inputs?: Registry_Docs_Install_PackageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Install_PackageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_install_package(inputs)
	return __fr.registry_docs_install_package(inputs)
});
/**
* | output |
* | --- |
* | "Command" |
*
* @param {Registry_Docs_Install_CommandInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_install_command = /** @type {((inputs?: Registry_Docs_Install_CommandInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Install_CommandInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_install_command(inputs)
	return __fr.registry_docs_install_command(inputs)
});
/**
* | output |
* | --- |
* | "This component is available as source only. Use the Command tab to install it." |
*
* @param {Registry_Docs_Install_Source_OnlyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_install_source_only = /** @type {((inputs?: Registry_Docs_Install_Source_OnlyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Install_Source_OnlyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_install_source_only(inputs)
	return __fr.registry_docs_install_source_only(inputs)
});
/**
* | output |
* | --- |
* | "Configure the KrakStack registry before running this command." |
*
* @param {Registry_Docs_Install_ConfigureInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_install_configure = /** @type {((inputs?: Registry_Docs_Install_ConfigureInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Install_ConfigureInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_install_configure(inputs)
	return __fr.registry_docs_install_configure(inputs)
});
/**
* | output |
* | --- |
* | "This item requires a workspace that provides its private adapter dependency." |
*
* @param {Registry_Docs_Install_WorkspaceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_install_workspace = /** @type {((inputs?: Registry_Docs_Install_WorkspaceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Install_WorkspaceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_install_workspace(inputs)
	return __fr.registry_docs_install_workspace(inputs)
});
/**
* | output |
* | --- |
* | "Dependencies" |
*
* @param {Registry_Docs_DependenciesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_dependencies = /** @type {((inputs?: Registry_Docs_DependenciesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_DependenciesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_dependencies(inputs)
	return __fr.registry_docs_dependencies(inputs)
});
/**
* | output |
* | --- |
* | "Services to provide" |
*
* @param {Registry_Docs_Service_DependenciesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_service_dependencies = /** @type {((inputs?: Registry_Docs_Service_DependenciesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Service_DependenciesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_service_dependencies(inputs)
	return __fr.registry_docs_service_dependencies(inputs)
});
/**
* | output |
* | --- |
* | "Services for specific features" |
*
* @param {Registry_Docs_Conditional_Service_DependenciesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_conditional_service_dependencies = /** @type {((inputs?: Registry_Docs_Conditional_Service_DependenciesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Conditional_Service_DependenciesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_conditional_service_dependencies(inputs)
	return __fr.registry_docs_conditional_service_dependencies(inputs)
});
/**
* | output |
* | --- |
* | "App-provided registry primitives" |
*
* @param {Registry_Docs_External_PrimitivesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_external_primitives = /** @type {((inputs?: Registry_Docs_External_PrimitivesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_External_PrimitivesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_external_primitives(inputs)
	return __fr.registry_docs_external_primitives(inputs)
});
/**
* | output |
* | --- |
* | "For a custom endpoint, such as R2" |
*
* @param {Registry_Docs_S3_Endpoint_ConditionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_s3_endpoint_condition = /** @type {((inputs?: Registry_Docs_S3_Endpoint_ConditionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_S3_Endpoint_ConditionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_s3_endpoint_condition(inputs)
	return __fr.registry_docs_s3_endpoint_condition(inputs)
});
/**
* | output |
* | --- |
* | "For document processing and upload scans" |
*
* @param {Registry_Docs_Asset_Workflows_ConditionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_asset_workflows_condition = /** @type {((inputs?: Registry_Docs_Asset_Workflows_ConditionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Asset_Workflows_ConditionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_asset_workflows_condition(inputs)
	return __fr.registry_docs_asset_workflows_condition(inputs)
});
/**
* | output |
* | --- |
* | "For malware scanning" |
*
* @param {Registry_Docs_Asset_Scanning_ConditionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_asset_scanning_condition = /** @type {((inputs?: Registry_Docs_Asset_Scanning_ConditionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Asset_Scanning_ConditionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_asset_scanning_condition(inputs)
	return __fr.registry_docs_asset_scanning_condition(inputs)
});
/**
* | output |
* | --- |
* | "For persistence and reporting" |
*
* @param {Registry_Docs_Event_Storage_ConditionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_event_storage_condition = /** @type {((inputs?: Registry_Docs_Event_Storage_ConditionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Event_Storage_ConditionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_event_storage_condition(inputs)
	return __fr.registry_docs_event_storage_condition(inputs)
});
/**
* | output |
* | --- |
* | "For durable subscribers" |
*
* @param {Registry_Docs_Event_Subscribers_ConditionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_event_subscribers_condition = /** @type {((inputs?: Registry_Docs_Event_Subscribers_ConditionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Event_Subscribers_ConditionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_event_subscribers_condition(inputs)
	return __fr.registry_docs_event_subscribers_condition(inputs)
});
/**
* | output |
* | --- |
* | "For notification delivery" |
*
* @param {Registry_Docs_Notification_Delivery_ConditionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_notification_delivery_condition = /** @type {((inputs?: Registry_Docs_Notification_Delivery_ConditionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Notification_Delivery_ConditionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_notification_delivery_condition(inputs)
	return __fr.registry_docs_notification_delivery_condition(inputs)
});
/**
* | output |
* | --- |
* | "For one-shot reminders" |
*
* @param {Registry_Docs_Notification_Reminders_ConditionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_notification_reminders_condition = /** @type {((inputs?: Registry_Docs_Notification_Reminders_ConditionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Notification_Reminders_ConditionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_notification_reminders_condition(inputs)
	return __fr.registry_docs_notification_reminders_condition(inputs)
});
/**
* | output |
* | --- |
* | "Packages" |
*
* @param {Registry_Docs_PackagesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_packages = /** @type {((inputs?: Registry_Docs_PackagesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_PackagesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_packages(inputs)
	return __fr.registry_docs_packages(inputs)
});
/**
* | output |
* | --- |
* | "Development dependencies" |
*
* @param {Registry_Docs_Dev_DependenciesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_dev_dependencies = /** @type {((inputs?: Registry_Docs_Dev_DependenciesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Dev_DependenciesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_dev_dependencies(inputs)
	return __fr.registry_docs_dev_dependencies(inputs)
});
/**
* | output |
* | --- |
* | "Registry" |
*
* @param {Registry_Docs_Registry_DependenciesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_registry_dependencies = /** @type {((inputs?: Registry_Docs_Registry_DependenciesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Registry_DependenciesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_registry_dependencies(inputs)
	return __fr.registry_docs_registry_dependencies(inputs)
});
/**
* | output |
* | --- |
* | "Runtime, Effect services, packages, and registry requirements for this item." |
*
* @param {Registry_Docs_Dependencies_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_docs_dependencies_description = /** @type {((inputs?: Registry_Docs_Dependencies_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Docs_Dependencies_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_docs_dependencies_description(inputs)
	return __fr.registry_docs_dependencies_description(inputs)
});
/**
* | output |
* | --- |
* | "Open the app menu. These example links stay on this page; the simulator is unavailable." |
*
* @param {New_Components_Switcher_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_switcher_help = /** @type {((inputs?: New_Components_Switcher_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Switcher_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_switcher_help(inputs)
	return __fr.new_components_switcher_help(inputs)
});
/**
* | output |
* | --- |
* | "Learning" |
*
* @param {New_Components_LearningInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_learning = /** @type {((inputs?: New_Components_LearningInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_LearningInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_learning(inputs)
	return __fr.new_components_learning(inputs)
});
/**
* | output |
* | --- |
* | "Explore your learning workspace." |
*
* @param {New_Components_Learning_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_learning_description = /** @type {((inputs?: New_Components_Learning_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Learning_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_learning_description(inputs)
	return __fr.new_components_learning_description(inputs)
});
/**
* | output |
* | --- |
* | "Courses" |
*
* @param {New_Components_CoursesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_courses = /** @type {((inputs?: New_Components_CoursesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_CoursesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_courses(inputs)
	return __fr.new_components_courses(inputs)
});
/**
* | output |
* | --- |
* | "Create and manage course content." |
*
* @param {New_Components_Courses_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_courses_description = /** @type {((inputs?: New_Components_Courses_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Courses_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_courses_description(inputs)
	return __fr.new_components_courses_description(inputs)
});
/**
* | output |
* | --- |
* | "Simulator" |
*
* @param {New_Components_SimulatorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_simulator = /** @type {((inputs?: New_Components_SimulatorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_SimulatorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_simulator(inputs)
	return __fr.new_components_simulator(inputs)
});
/**
* | output |
* | --- |
* | "Example API key" |
*
* @param {New_Components_Example_KeyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_example_key = /** @type {((inputs?: New_Components_Example_KeyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Example_KeyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_example_key(inputs)
	return __fr.new_components_example_key(inputs)
});
/**
* | output |
* | --- |
* | "Example URL" |
*
* @param {New_Components_Example_UrlInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_example_url = /** @type {((inputs?: New_Components_Example_UrlInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Example_UrlInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_example_url(inputs)
	return __fr.new_components_example_url(inputs)
});
/**
* | output |
* | --- |
* | "install command" |
*
* @param {Copy_Button_Preview_Install_CommandInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const copy_button_preview_install_command = /** @type {((inputs?: Copy_Button_Preview_Install_CommandInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Copy_Button_Preview_Install_CommandInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.copy_button_preview_install_command(inputs)
	return __fr.copy_button_preview_install_command(inputs)
});
/**
* | output |
* | --- |
* | "Default" |
*
* @param {Copy_Button_Preview_DefaultInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const copy_button_preview_default = /** @type {((inputs?: Copy_Button_Preview_DefaultInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Copy_Button_Preview_DefaultInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.copy_button_preview_default(inputs)
	return __fr.copy_button_preview_default(inputs)
});
/**
* | output |
* | --- |
* | "Small" |
*
* @param {Copy_Button_Preview_SmallInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const copy_button_preview_small = /** @type {((inputs?: Copy_Button_Preview_SmallInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Copy_Button_Preview_SmallInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.copy_button_preview_small(inputs)
	return __fr.copy_button_preview_small(inputs)
});
/**
* | output |
* | --- |
* | "Large" |
*
* @param {Copy_Button_Preview_LargeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const copy_button_preview_large = /** @type {((inputs?: Copy_Button_Preview_LargeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Copy_Button_Preview_LargeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.copy_button_preview_large(inputs)
	return __fr.copy_button_preview_large(inputs)
});
/**
* | output |
* | --- |
* | "Contact email" |
*
* @param {New_Components_Example_Contact_EmailInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_example_contact_email = /** @type {((inputs?: New_Components_Example_Contact_EmailInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Example_Contact_EmailInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_example_contact_email(inputs)
	return __fr.new_components_example_contact_email(inputs)
});
/**
* | output |
* | --- |
* | "Disabled example key" |
*
* @param {New_Components_Disabled_KeyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_disabled_key = /** @type {((inputs?: New_Components_Disabled_KeyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Disabled_KeyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_disabled_key(inputs)
	return __fr.new_components_disabled_key(inputs)
});
/**
* | output |
* | --- |
* | "Example values only. Revealed values hide again after five seconds. Masking is not a security boundary." |
*
* @param {New_Components_Secret_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_secret_help = /** @type {((inputs?: New_Components_Secret_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Secret_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_secret_help(inputs)
	return __fr.new_components_secret_help(inputs)
});
/**
* | output |
* | --- |
* | "Recipients" |
*
* @param {New_Components_RecipientsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_recipients = /** @type {((inputs?: New_Components_RecipientsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_RecipientsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_recipients(inputs)
	return __fr.new_components_recipients(inputs)
});
/**
* | output |
* | --- |
* | "Unique entries: {count}. Duplicates: {duplicates}." |
*
* @param {New_Components_List_SummaryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_list_summary = /** @type {((inputs: New_Components_List_SummaryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_List_SummaryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_list_summary(inputs)
	return __fr.new_components_list_summary(inputs)
});
/**
* | output |
* | --- |
* | "The draft stays unchanged while you type. This example normalizes case for duplicate counting; it does not validate email addresses or send messages." |
*
* @param {New_Components_List_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_list_help = /** @type {((inputs?: New_Components_List_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_List_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_list_help(inputs)
	return __fr.new_components_list_help(inputs)
});
/**
* | output |
* | --- |
* | "Email" |
*
* @param {New_Components_EmailInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_email = /** @type {((inputs?: New_Components_EmailInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_EmailInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_email(inputs)
	return __fr.new_components_email(inputs)
});
/**
* | output |
* | --- |
* | "Receive updates in your inbox." |
*
* @param {New_Components_Email_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_email_description = /** @type {((inputs?: New_Components_Email_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Email_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_email_description(inputs)
	return __fr.new_components_email_description(inputs)
});
/**
* | output |
* | --- |
* | "In-app messages" |
*
* @param {New_Components_MessageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_message = /** @type {((inputs?: New_Components_MessageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_MessageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_message(inputs)
	return __fr.new_components_message(inputs)
});
/**
* | output |
* | --- |
* | "Read updates in your workspace." |
*
* @param {New_Components_Message_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_message_description = /** @type {((inputs?: New_Components_Message_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Message_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_message_description(inputs)
	return __fr.new_components_message_description(inputs)
});
/**
* | output |
* | --- |
* | "Choose a primary channel" |
*
* @param {New_Components_Primary_ChannelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_primary_channel = /** @type {((inputs?: New_Components_Primary_ChannelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Primary_ChannelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_primary_channel(inputs)
	return __fr.new_components_primary_channel(inputs)
});
/**
* | output |
* | --- |
* | "Choose available channels" |
*
* @param {New_Components_ChannelsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_channels = /** @type {((inputs?: New_Components_ChannelsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_ChannelsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_channels(inputs)
	return __fr.new_components_channels(inputs)
});
/**
* | output |
* | --- |
* | "Uploading" |
*
* @param {New_Components_Upload_ProgressInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_progress = /** @type {((inputs?: New_Components_Upload_ProgressInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_ProgressInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_progress(inputs)
	return __fr.new_components_upload_progress(inputs)
});
/**
* | output |
* | --- |
* | "File verification" |
*
* @param {New_Components_Upload_ScanningInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_scanning = /** @type {((inputs?: New_Components_Upload_ScanningInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_ScanningInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_scanning(inputs)
	return __fr.new_components_upload_scanning(inputs)
});
/**
* | output |
* | --- |
* | "Malware check" |
*
* @param {New_Components_Upload_Scanning_MalwareInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_scanning_malware = /** @type {((inputs?: New_Components_Upload_Scanning_MalwareInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_Scanning_MalwareInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_scanning_malware(inputs)
	return __fr.new_components_upload_scanning_malware(inputs)
});
/**
* | output |
* | --- |
* | "Processing" |
*
* @param {New_Components_Upload_ProcessingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_processing = /** @type {((inputs?: New_Components_Upload_ProcessingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_ProcessingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_processing(inputs)
	return __fr.new_components_upload_processing(inputs)
});
/**
* | output |
* | --- |
* | "Complete" |
*
* @param {New_Components_Upload_DoneInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_done = /** @type {((inputs?: New_Components_Upload_DoneInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_DoneInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_done(inputs)
	return __fr.new_components_upload_done(inputs)
});
/**
* | output |
* | --- |
* | "Show error" |
*
* @param {New_Components_Upload_ErrorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_error = /** @type {((inputs?: New_Components_Upload_ErrorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_ErrorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_error(inputs)
	return __fr.new_components_upload_error(inputs)
});
/**
* | output |
* | --- |
* | "Example upload failure. Try again." |
*
* @param {New_Components_Upload_FailureInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_failure = /** @type {((inputs?: New_Components_Upload_FailureInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_FailureInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_failure(inputs)
	return __fr.new_components_upload_failure(inputs)
});
/**
* | output |
* | --- |
* | "State demonstration only: no file is uploaded. Your application supplies real progress and owns cancellation, retry and processing." |
*
* @param {New_Components_Upload_HelpInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const new_components_upload_help = /** @type {((inputs?: New_Components_Upload_HelpInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<New_Components_Upload_HelpInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.new_components_upload_help(inputs)
	return __fr.new_components_upload_help(inputs)
});
/**
* | output |
* | --- |
* | "Interactive notification menu" |
*
* @param {Notification_Menu_Preview_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_title = /** @type {((inputs?: Notification_Menu_Preview_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_title(inputs)
	return __fr.notification_menu_preview_title(inputs)
});
/**
* | output |
* | --- |
* | "Open the bell to mark notifications as read. Archive one notification or the entire inbox, then switch to Archived. Reset the demo to try again. These exampl..." |
*
* @param {Notification_Menu_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_description = /** @type {((inputs?: Notification_Menu_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_description(inputs)
	return __fr.notification_menu_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Reset demo" |
*
* @param {Notification_Menu_Preview_ResetInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_reset = /** @type {((inputs?: Notification_Menu_Preview_ResetInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_ResetInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_reset(inputs)
	return __fr.notification_menu_preview_reset(inputs)
});
/**
* | output |
* | --- |
* | "Course invitation: Building accessible and inclusive learning experiences" |
*
* @param {Notification_Menu_Preview_Course_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_course_title = /** @type {((inputs?: Notification_Menu_Preview_Course_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Course_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_course_title(inputs)
	return __fr.notification_menu_preview_course_title(inputs)
});
/**
* | output |
* | --- |
* | "Your team invited you to a new course. This longer example shows how notification content wraps inside the card without pushing its archive action outside th..." |
*
* @param {Notification_Menu_Preview_Course_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_course_description = /** @type {((inputs?: Notification_Menu_Preview_Course_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Course_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_course_description(inputs)
	return __fr.notification_menu_preview_course_description(inputs)
});
/**
* | output |
* | --- |
* | "Collection invitation" |
*
* @param {Notification_Menu_Preview_Collection_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_collection_title = /** @type {((inputs?: Notification_Menu_Preview_Collection_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Collection_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_collection_title(inputs)
	return __fr.notification_menu_preview_collection_title(inputs)
});
/**
* | output |
* | --- |
* | "Explore your team's onboarding collection and choose your next course." |
*
* @param {Notification_Menu_Preview_Collection_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_collection_description = /** @type {((inputs?: Notification_Menu_Preview_Collection_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Collection_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_collection_description(inputs)
	return __fr.notification_menu_preview_collection_description(inputs)
});
/**
* | output |
* | --- |
* | "Your export is ready" |
*
* @param {Notification_Menu_Preview_Export_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_export_title = /** @type {((inputs?: Notification_Menu_Preview_Export_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Export_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_export_title(inputs)
	return __fr.notification_menu_preview_export_title(inputs)
});
/**
* | output |
* | --- |
* | "Continue your learning" |
*
* @param {Notification_Menu_Preview_Reminder_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_reminder_title = /** @type {((inputs?: Notification_Menu_Preview_Reminder_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Reminder_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_reminder_title(inputs)
	return __fr.notification_menu_preview_reminder_title(inputs)
});
/**
* | output |
* | --- |
* | "Your next lesson is waiting. Pick up where you left off in your team's onboarding course." |
*
* @param {Notification_Menu_Preview_Reminder_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_reminder_description = /** @type {((inputs?: Notification_Menu_Preview_Reminder_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Reminder_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_reminder_description(inputs)
	return __fr.notification_menu_preview_reminder_description(inputs)
});
/**
* | output |
* | --- |
* | "Course completed" |
*
* @param {Notification_Menu_Preview_Completion_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_completion_title = /** @type {((inputs?: Notification_Menu_Preview_Completion_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Completion_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_completion_title(inputs)
	return __fr.notification_menu_preview_completion_title(inputs)
});
/**
* | output |
* | --- |
* | "You've completed your first course. Review your progress and explore more learning opportunities." |
*
* @param {Notification_Menu_Preview_Completion_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_completion_description = /** @type {((inputs?: Notification_Menu_Preview_Completion_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Completion_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_completion_description(inputs)
	return __fr.notification_menu_preview_completion_description(inputs)
});
/**
* | output |
* | --- |
* | "This notification was already archived. Archived items remain available in the Archived tab." |
*
* @param {Notification_Menu_Preview_Export_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_menu_preview_export_description = /** @type {((inputs?: Notification_Menu_Preview_Export_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Menu_Preview_Export_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_menu_preview_export_description(inputs)
	return __fr.notification_menu_preview_export_description(inputs)
});
/**
* | output |
* | --- |
* | "Map menu" |
*
* @param {Map_Picker_Preview_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_picker_preview_title = /** @type {((inputs?: Map_Picker_Preview_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Picker_Preview_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_picker_preview_title(inputs)
	return __fr.map_picker_preview_title(inputs)
});
/**
* | output |
* | --- |
* | "Try radius selection or pinpoint-only selection and draft confirmation. Suggestions and IP/browser location actions use example data; no lookup or location p..." |
*
* @param {Map_Picker_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_picker_preview_description = /** @type {((inputs?: Map_Picker_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Picker_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_picker_preview_description(inputs)
	return __fr.map_picker_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Choose a pinpoint" |
*
* @param {Map_Menu_Preview_PointInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_menu_preview_point = /** @type {((inputs?: Map_Menu_Preview_PointInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Menu_Preview_PointInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_menu_preview_point(inputs)
	return __fr.map_menu_preview_point(inputs)
});
/**
* | output |
* | --- |
* | "Selected: {place}" |
*
* @param {Map_Menu_Preview_Selected_PointInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_menu_preview_selected_point = /** @type {((inputs: Map_Menu_Preview_Selected_PointInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Menu_Preview_Selected_PointInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_menu_preview_selected_point(inputs)
	return __fr.map_menu_preview_selected_point(inputs)
});
/**
* | output |
* | --- |
* | "Inline location selection" |
*
* @param {Map_Menu_Preview_Inline_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_menu_preview_inline_title = /** @type {((inputs?: Map_Menu_Preview_Inline_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Menu_Preview_Inline_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_menu_preview_inline_title(inputs)
	return __fr.map_menu_preview_inline_title(inputs)
});
/**
* | output |
* | --- |
* | "Search above the map without opening a dialog. Red pins and address details match the popup. Confirm to save this example selection, or Cancel to restore it...." |
*
* @param {Map_Menu_Preview_Inline_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_menu_preview_inline_description = /** @type {((inputs?: Map_Menu_Preview_Inline_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Menu_Preview_Inline_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_menu_preview_inline_description(inputs)
	return __fr.map_menu_preview_inline_description(inputs)
});
/**
* | output |
* | --- |
* | "Google Maps browser key (optional)" |
*
* @param {Map_Picker_Preview_KeyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_picker_preview_key = /** @type {((inputs?: Map_Picker_Preview_KeyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Picker_Preview_KeyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_picker_preview_key(inputs)
	return __fr.map_picker_preview_key(inputs)
});
/**
* | output |
* | --- |
* | "A referrer-restricted browser key" |
*
* @param {Map_Picker_Preview_Key_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_picker_preview_key_placeholder = /** @type {((inputs?: Map_Picker_Preview_Key_PlaceholderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Picker_Preview_Key_PlaceholderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_picker_preview_key_placeholder(inputs)
	return __fr.map_picker_preview_key_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "Choose a location" |
*
* @param {Map_Picker_Preview_OpenInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_picker_preview_open = /** @type {((inputs?: Map_Picker_Preview_OpenInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Picker_Preview_OpenInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_picker_preview_open(inputs)
	return __fr.map_picker_preview_open(inputs)
});
/**
* | output |
* | --- |
* | "Selected: {place} · {distance} km" |
*
* @param {Map_Picker_Preview_SelectedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const map_picker_preview_selected = /** @type {((inputs: Map_Picker_Preview_SelectedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Map_Picker_Preview_SelectedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.map_picker_preview_selected(inputs)
	return __fr.map_picker_preview_selected(inputs)
});
/**
* | output |
* | --- |
* | "Step navigation" |
*
* @param {Stepper_Preview_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_title = /** @type {((inputs?: Stepper_Preview_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_title(inputs)
	return __fr.stepper_preview_title(inputs)
});
/**
* | output |
* | --- |
* | "Try the steps or use Previous and Continue. The host controls navigation; the stepper never saves a form." |
*
* @param {Stepper_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_description = /** @type {((inputs?: Stepper_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_description(inputs)
	return __fr.stepper_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Connect" |
*
* @param {Stepper_Preview_ConnectInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_connect = /** @type {((inputs?: Stepper_Preview_ConnectInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_ConnectInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_connect(inputs)
	return __fr.stepper_preview_connect(inputs)
});
/**
* | output |
* | --- |
* | "Configure" |
*
* @param {Stepper_Preview_ConfigureInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_configure = /** @type {((inputs?: Stepper_Preview_ConfigureInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_ConfigureInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_configure(inputs)
	return __fr.stepper_preview_configure(inputs)
});
/**
* | output |
* | --- |
* | "Verify" |
*
* @param {Stepper_Preview_VerifyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_verify = /** @type {((inputs?: Stepper_Preview_VerifyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_VerifyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_verify(inputs)
	return __fr.stepper_preview_verify(inputs)
});
/**
* | output |
* | --- |
* | "Your project supplies the content, validation and saving behavior for this step." |
*
* @param {Stepper_Preview_ContentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_content = /** @type {((inputs?: Stepper_Preview_ContentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_ContentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_content(inputs)
	return __fr.stepper_preview_content(inputs)
});
/**
* | output |
* | --- |
* | "Previous" |
*
* @param {Stepper_Preview_PreviousInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_previous = /** @type {((inputs?: Stepper_Preview_PreviousInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_PreviousInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_previous(inputs)
	return __fr.stepper_preview_previous(inputs)
});
/**
* | output |
* | --- |
* | "Continue" |
*
* @param {Stepper_Preview_ContinueInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_continue = /** @type {((inputs?: Stepper_Preview_ContinueInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_ContinueInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_continue(inputs)
	return __fr.stepper_preview_continue(inputs)
});
/**
* | output |
* | --- |
* | "Start again" |
*
* @param {Stepper_Preview_RestartInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_preview_restart = /** @type {((inputs?: Stepper_Preview_RestartInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Preview_RestartInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_preview_restart(inputs)
	return __fr.stepper_preview_restart(inputs)
});
/**
* | output |
* | --- |
* | "Details" |
*
* @param {Stepper_Example_DetailsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_details = /** @type {((inputs?: Stepper_Example_DetailsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_DetailsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_details(inputs)
	return __fr.stepper_example_details(inputs)
});
/**
* | output |
* | --- |
* | "Review" |
*
* @param {Stepper_Example_ReviewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_review = /** @type {((inputs?: Stepper_Example_ReviewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_ReviewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_review(inputs)
	return __fr.stepper_example_review(inputs)
});
/**
* | output |
* | --- |
* | "Done" |
*
* @param {Stepper_Example_DoneInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_done = /** @type {((inputs?: Stepper_Example_DoneInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_DoneInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_done(inputs)
	return __fr.stepper_example_done(inputs)
});
/**
* | output |
* | --- |
* | "A form with review" |
*
* @param {Stepper_Example_Form_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_form_title = /** @type {((inputs?: Stepper_Example_Form_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_Form_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_form_title(inputs)
	return __fr.stepper_example_form_title(inputs)
});
/**
* | output |
* | --- |
* | "Enter a project name, review it, then confirm. Previous skips validation and keeps your draft. This demo does not save data." |
*
* @param {Stepper_Example_Form_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_form_description = /** @type {((inputs?: Stepper_Example_Form_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_Form_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_form_description(inputs)
	return __fr.stepper_example_form_description(inputs)
});
/**
* | output |
* | --- |
* | "Project name (required)" |
*
* @param {Stepper_Example_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_name = /** @type {((inputs?: Stepper_Example_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_name(inputs)
	return __fr.stepper_example_name(inputs)
});
/**
* | output |
* | --- |
* | "Confirm" |
*
* @param {Stepper_Example_ConfirmInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_confirm = /** @type {((inputs?: Stepper_Example_ConfirmInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_ConfirmInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_confirm(inputs)
	return __fr.stepper_example_confirm(inputs)
});
/**
* | output |
* | --- |
* | "Review complete. Nothing was sent or saved; your draft stays available until you leave this page." |
*
* @param {Stepper_Example_FinishedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_finished = /** @type {((inputs?: Stepper_Example_FinishedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_FinishedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_finished(inputs)
	return __fr.stepper_example_finished(inputs)
});
/**
* | output |
* | --- |
* | "Read-only progress" |
*
* @param {Stepper_Example_Vertical_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_vertical_title = /** @type {((inputs?: Stepper_Example_Vertical_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_Vertical_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_vertical_title(inputs)
	return __fr.stepper_example_vertical_title(inputs)
});
/**
* | output |
* | --- |
* | "A vertical layout with descriptions and explicit states, without navigation controls or numbered indicators." |
*
* @param {Stepper_Example_Vertical_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_vertical_description = /** @type {((inputs?: Stepper_Example_Vertical_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_Vertical_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_vertical_description(inputs)
	return __fr.stepper_example_vertical_description(inputs)
});
/**
* | output |
* | --- |
* | "Connection established" |
*
* @param {Stepper_Example_ConnectedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_connected = /** @type {((inputs?: Stepper_Example_ConnectedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_ConnectedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_connected(inputs)
	return __fr.stepper_example_connected(inputs)
});
/**
* | output |
* | --- |
* | "Configuration needs attention" |
*
* @param {Stepper_Example_AttentionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_attention = /** @type {((inputs?: Stepper_Example_AttentionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_AttentionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_attention(inputs)
	return __fr.stepper_example_attention(inputs)
});
/**
* | output |
* | --- |
* | "Waiting for configuration" |
*
* @param {Stepper_Example_WaitingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stepper_example_waiting = /** @type {((inputs?: Stepper_Example_WaitingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stepper_Example_WaitingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stepper_example_waiting(inputs)
	return __fr.stepper_example_waiting(inputs)
});
/**
* | output |
* | --- |
* | "Staff email administration" |
*
* @param {Notifications_Staff_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_title = /** @type {((inputs?: Notifications_Staff_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_title(inputs)
	return __fr.notifications_staff_title(inputs)
});
/**
* | output |
* | --- |
* | "Read-only access to existing email deliveries within your authorized scopes. Acceptance is not confirmed delivery or reading." |
*
* @param {Notifications_Staff_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_description = /** @type {((inputs?: Notifications_Staff_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_description(inputs)
	return __fr.notifications_staff_description(inputs)
});
/**
* | output |
* | --- |
* | "Publication source" |
*
* @param {Notifications_Staff_SourceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_source = /** @type {((inputs?: Notifications_Staff_SourceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_SourceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_source(inputs)
	return __fr.notifications_staff_source(inputs)
});
/**
* | output |
* | --- |
* | "All authorized emails" |
*
* @param {Notifications_Staff_AllInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_all = /** @type {((inputs?: Notifications_Staff_AllInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_AllInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_all(inputs)
	return __fr.notifications_staff_all(inputs)
});
/**
* | output |
* | --- |
* | "Legacy contact publications" |
*
* @param {Notifications_Staff_ContactsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_contacts = /** @type {((inputs?: Notifications_Staff_ContactsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_ContactsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_contacts(inputs)
	return __fr.notifications_staff_contacts(inputs)
});
/**
* | output |
* | --- |
* | "Native publications" |
*
* @param {Notifications_Staff_EngineInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_engine = /** @type {((inputs?: Notifications_Staff_EngineInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_EngineInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_engine(inputs)
	return __fr.notifications_staff_engine(inputs)
});
/**
* | output |
* | --- |
* | "Recipient account" |
*
* @param {Notifications_Staff_AccountInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_account = /** @type {((inputs?: Notifications_Staff_AccountInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_AccountInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_account(inputs)
	return __fr.notifications_staff_account(inputs)
});
/**
* | output |
* | --- |
* | "Organization" |
*
* @param {Notifications_Staff_OrganizationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_organization = /** @type {((inputs?: Notifications_Staff_OrganizationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_OrganizationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_organization(inputs)
	return __fr.notifications_staff_organization(inputs)
});
/**
* | output |
* | --- |
* | "Workspace" |
*
* @param {Notifications_Staff_WorkspaceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_workspace = /** @type {((inputs?: Notifications_Staff_WorkspaceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_WorkspaceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_workspace(inputs)
	return __fr.notifications_staff_workspace(inputs)
});
/**
* | output |
* | --- |
* | "Template" |
*
* @param {Notifications_Staff_TemplateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_template = /** @type {((inputs?: Notifications_Staff_TemplateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_TemplateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_template(inputs)
	return __fr.notifications_staff_template(inputs)
});
/**
* | output |
* | --- |
* | "Transactional" |
*
* @param {Notifications_Staff_TransactionalInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_transactional = /** @type {((inputs?: Notifications_Staff_TransactionalInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_TransactionalInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_transactional(inputs)
	return __fr.notifications_staff_transactional(inputs)
});
/**
* | output |
* | --- |
* | "Notification" |
*
* @param {Notifications_Staff_NotificationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_notification = /** @type {((inputs?: Notifications_Staff_NotificationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_NotificationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_notification(inputs)
	return __fr.notifications_staff_notification(inputs)
});
/**
* | output |
* | --- |
* | "Marketing" |
*
* @param {Notifications_Staff_MarketingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_marketing = /** @type {((inputs?: Notifications_Staff_MarketingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_MarketingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_marketing(inputs)
	return __fr.notifications_staff_marketing(inputs)
});
/**
* | output |
* | --- |
* | "Event key" |
*
* @param {Notifications_Staff_EventInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_event = /** @type {((inputs?: Notifications_Staff_EventInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_EventInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_event(inputs)
	return __fr.notifications_staff_event(inputs)
});
/**
* | output |
* | --- |
* | "Authorized domain references" |
*
* @param {Notifications_Staff_ReferencesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_references = /** @type {((inputs?: Notifications_Staff_ReferencesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_ReferencesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_references(inputs)
	return __fr.notifications_staff_references(inputs)
});
/**
* | output |
* | --- |
* | "Confirmation and bounce counts cover only deliveries with configured provider feedback. Unavailable feedback is not evidence of successful delivery or zero b..." |
*
* @param {Notifications_Staff_Feedback_NoticeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_feedback_notice = /** @type {((inputs?: Notifications_Staff_Feedback_NoticeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_Feedback_NoticeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_feedback_notice(inputs)
	return __fr.notifications_staff_feedback_notice(inputs)
});
/**
* | output |
* | --- |
* | "Emails covered by feedback reconciliation" |
*
* @param {Notifications_Staff_Feedback_CoveredInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_feedback_covered = /** @type {((inputs?: Notifications_Staff_Feedback_CoveredInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_Feedback_CoveredInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_feedback_covered(inputs)
	return __fr.notifications_staff_feedback_covered(inputs)
});
/**
* | output |
* | --- |
* | "Emails without feedback coverage" |
*
* @param {Notifications_Staff_Feedback_UnavailableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notifications_staff_feedback_unavailable = /** @type {((inputs?: Notifications_Staff_Feedback_UnavailableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notifications_Staff_Feedback_UnavailableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notifications_staff_feedback_unavailable(inputs)
	return __fr.notifications_staff_feedback_unavailable(inputs)
});
/**
* | output |
* | --- |
* | "Contact profile and consent history" |
*
* @param {Kraksend_Ops_Contact_HistoryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_contact_history = /** @type {((inputs?: Kraksend_Ops_Contact_HistoryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Contact_HistoryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_contact_history(inputs)
	return __fr.kraksend_ops_contact_history(inputs)
});
/**
* | output |
* | --- |
* | "Consent source" |
*
* @param {Kraksend_Ops_SourceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_source = /** @type {((inputs?: Kraksend_Ops_SourceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_SourceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_source(inputs)
	return __fr.kraksend_ops_source(inputs)
});
/**
* | output |
* | --- |
* | "Notice version" |
*
* @param {Kraksend_Ops_Notice_VersionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_notice_version = /** @type {((inputs?: Kraksend_Ops_Notice_VersionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Notice_VersionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_notice_version(inputs)
	return __fr.kraksend_ops_notice_version(inputs)
});
/**
* | output |
* | --- |
* | "Contact language" |
*
* @param {Kraksend_Ops_LocaleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_locale = /** @type {((inputs?: Kraksend_Ops_LocaleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_LocaleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_locale(inputs)
	return __fr.kraksend_ops_locale(inputs)
});
/**
* | output |
* | --- |
* | "Sending operations" |
*
* @param {Kraksend_Ops_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_title = /** @type {((inputs?: Kraksend_Ops_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_title(inputs)
	return __fr.kraksend_ops_title(inputs)
});
/**
* | output |
* | --- |
* | "Installation email activity, refreshed every 15 seconds. Dates use ISO timestamps with timezone; end is exclusive. Delivery statistics use publication time; ..." |
*
* @param {Kraksend_Ops_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_description = /** @type {((inputs?: Kraksend_Ops_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_description(inputs)
	return __fr.kraksend_ops_description(inputs)
});
/**
* | output |
* | --- |
* | "Overview" |
*
* @param {Kraksend_Ops_OverviewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_overview = /** @type {((inputs?: Kraksend_Ops_OverviewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_OverviewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_overview(inputs)
	return __fr.kraksend_ops_overview(inputs)
});
/**
* | output |
* | --- |
* | "Delivery activity" |
*
* @param {Kraksend_Ops_ActivityInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_activity = /** @type {((inputs?: Kraksend_Ops_ActivityInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ActivityInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_activity(inputs)
	return __fr.kraksend_ops_activity(inputs)
});
/**
* | output |
* | --- |
* | "Bounces and feedback" |
*
* @param {Kraksend_Ops_FeedbackInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_feedback = /** @type {((inputs?: Kraksend_Ops_FeedbackInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_FeedbackInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_feedback(inputs)
	return __fr.kraksend_ops_feedback(inputs)
});
/**
* | output |
* | --- |
* | "Suppressions" |
*
* @param {Kraksend_Ops_SuppressionsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_suppressions = /** @type {((inputs?: Kraksend_Ops_SuppressionsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_SuppressionsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_suppressions(inputs)
	return __fr.kraksend_ops_suppressions(inputs)
});
/**
* | output |
* | --- |
* | "Suppression history" |
*
* @param {Kraksend_Ops_AuditInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_audit = /** @type {((inputs?: Kraksend_Ops_AuditInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_AuditInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_audit(inputs)
	return __fr.kraksend_ops_audit(inputs)
});
/**
* | output |
* | --- |
* | "Campaign recipients" |
*
* @param {Kraksend_Ops_RecipientsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_recipients = /** @type {((inputs?: Kraksend_Ops_RecipientsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_RecipientsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_recipients(inputs)
	return __fr.kraksend_ops_recipients(inputs)
});
/**
* | output |
* | --- |
* | "Refresh" |
*
* @param {Kraksend_Ops_RefreshInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_refresh = /** @type {((inputs?: Kraksend_Ops_RefreshInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_RefreshInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_refresh(inputs)
	return __fr.kraksend_ops_refresh(inputs)
});
/**
* | output |
* | --- |
* | "No matching records." |
*
* @param {Kraksend_Ops_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_empty = /** @type {((inputs?: Kraksend_Ops_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_empty(inputs)
	return __fr.kraksend_ops_empty(inputs)
});
/**
* | output |
* | --- |
* | "Search records" |
*
* @param {Kraksend_Ops_SearchInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_search = /** @type {((inputs?: Kraksend_Ops_SearchInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_SearchInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_search(inputs)
	return __fr.kraksend_ops_search(inputs)
});
/**
* | output |
* | --- |
* | "From (ISO timestamp, optional)" |
*
* @param {Kraksend_Ops_SinceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_since = /** @type {((inputs?: Kraksend_Ops_SinceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_SinceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_since(inputs)
	return __fr.kraksend_ops_since(inputs)
});
/**
* | output |
* | --- |
* | "Until (ISO timestamp, optional)" |
*
* @param {Kraksend_Ops_UntilInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_until = /** @type {((inputs?: Kraksend_Ops_UntilInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_UntilInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_until(inputs)
	return __fr.kraksend_ops_until(inputs)
});
/**
* | output |
* | --- |
* | "Apply filters" |
*
* @param {Kraksend_Ops_ApplyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_apply = /** @type {((inputs?: Kraksend_Ops_ApplyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ApplyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_apply(inputs)
	return __fr.kraksend_ops_apply(inputs)
});
/**
* | output |
* | --- |
* | "All" |
*
* @param {Kraksend_Ops_AllInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_all = /** @type {((inputs?: Kraksend_Ops_AllInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_AllInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_all(inputs)
	return __fr.kraksend_ops_all(inputs)
});
/**
* | output |
* | --- |
* | "Total publications" |
*
* @param {Kraksend_Ops_TotalInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_total = /** @type {((inputs?: Kraksend_Ops_TotalInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_TotalInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_total(inputs)
	return __fr.kraksend_ops_total(inputs)
});
/**
* | output |
* | --- |
* | "Queued" |
*
* @param {Kraksend_Ops_QueuedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_queued = /** @type {((inputs?: Kraksend_Ops_QueuedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_QueuedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_queued(inputs)
	return __fr.kraksend_ops_queued(inputs)
});
/**
* | output |
* | --- |
* | "Processing" |
*
* @param {Kraksend_Ops_ProcessingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_processing = /** @type {((inputs?: Kraksend_Ops_ProcessingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ProcessingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_processing(inputs)
	return __fr.kraksend_ops_processing(inputs)
});
/**
* | output |
* | --- |
* | "Retrying or deferred" |
*
* @param {Kraksend_Ops_RetryingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_retrying = /** @type {((inputs?: Kraksend_Ops_RetryingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_RetryingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_retrying(inputs)
	return __fr.kraksend_ops_retrying(inputs)
});
/**
* | output |
* | --- |
* | "Soft bounced" |
*
* @param {Kraksend_Ops_Soft_BouncedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_soft_bounced = /** @type {((inputs?: Kraksend_Ops_Soft_BouncedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Soft_BouncedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_soft_bounced(inputs)
	return __fr.kraksend_ops_soft_bounced(inputs)
});
/**
* | output |
* | --- |
* | "Unmatched feedback events" |
*
* @param {Kraksend_Ops_Pending_FeedbackInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_pending_feedback = /** @type {((inputs?: Kraksend_Ops_Pending_FeedbackInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Pending_FeedbackInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_pending_feedback(inputs)
	return __fr.kraksend_ops_pending_feedback(inputs)
});
/**
* | output |
* | --- |
* | "Active suppression records" |
*
* @param {Kraksend_Ops_Active_SuppressionsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_active_suppressions = /** @type {((inputs?: Kraksend_Ops_Active_SuppressionsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Active_SuppressionsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_active_suppressions(inputs)
	return __fr.kraksend_ops_active_suppressions(inputs)
});
/**
* | output |
* | --- |
* | "Hard and soft bounces" |
*
* @param {Kraksend_Ops_BouncesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_bounces = /** @type {((inputs?: Kraksend_Ops_BouncesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_BouncesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_bounces(inputs)
	return __fr.kraksend_ops_bounces(inputs)
});
/**
* | output |
* | --- |
* | "Campaign" |
*
* @param {Kraksend_Ops_CampaignInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_campaign = /** @type {((inputs?: Kraksend_Ops_CampaignInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_CampaignInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_campaign(inputs)
	return __fr.kraksend_ops_campaign(inputs)
});
/**
* | output |
* | --- |
* | "Campaign ID (optional for activity)" |
*
* @param {Kraksend_Ops_Campaign_IdInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_campaign_id = /** @type {((inputs?: Kraksend_Ops_Campaign_IdInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Campaign_IdInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_campaign_id(inputs)
	return __fr.kraksend_ops_campaign_id(inputs)
});
/**
* | output |
* | --- |
* | "Provider" |
*
* @param {Kraksend_Ops_ProviderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_provider = /** @type {((inputs?: Kraksend_Ops_ProviderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ProviderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_provider(inputs)
	return __fr.kraksend_ops_provider(inputs)
});
/**
* | output |
* | --- |
* | "Provider message ID" |
*
* @param {Kraksend_Ops_Provider_Message_IdInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_provider_message_id = /** @type {((inputs?: Kraksend_Ops_Provider_Message_IdInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Provider_Message_IdInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_provider_message_id(inputs)
	return __fr.kraksend_ops_provider_message_id(inputs)
});
/**
* | output |
* | --- |
* | "Provider attempts" |
*
* @param {Kraksend_Ops_AttemptsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_attempts = /** @type {((inputs?: Kraksend_Ops_AttemptsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_AttemptsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_attempts(inputs)
	return __fr.kraksend_ops_attempts(inputs)
});
/**
* | output |
* | --- |
* | "Created" |
*
* @param {Kraksend_Ops_CreatedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_created = /** @type {((inputs?: Kraksend_Ops_CreatedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_CreatedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_created(inputs)
	return __fr.kraksend_ops_created(inputs)
});
/**
* | output |
* | --- |
* | "Scheduled for" |
*
* @param {Kraksend_Ops_ScheduledInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_scheduled = /** @type {((inputs?: Kraksend_Ops_ScheduledInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ScheduledInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_scheduled(inputs)
	return __fr.kraksend_ops_scheduled(inputs)
});
/**
* | output |
* | --- |
* | "Updated" |
*
* @param {Kraksend_Ops_UpdatedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_updated = /** @type {((inputs?: Kraksend_Ops_UpdatedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_UpdatedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_updated(inputs)
	return __fr.kraksend_ops_updated(inputs)
});
/**
* | output |
* | --- |
* | "Reason / diagnostic" |
*
* @param {Kraksend_Ops_ReasonInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_reason = /** @type {((inputs?: Kraksend_Ops_ReasonInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ReasonInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_reason(inputs)
	return __fr.kraksend_ops_reason(inputs)
});
/**
* | output |
* | --- |
* | "View delivery" |
*
* @param {Kraksend_Ops_InspectInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_inspect = /** @type {((inputs?: Kraksend_Ops_InspectInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_InspectInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_inspect(inputs)
	return __fr.kraksend_ops_inspect(inputs)
});
/**
* | output |
* | --- |
* | "Correlation" |
*
* @param {Kraksend_Ops_CorrelationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_correlation = /** @type {((inputs?: Kraksend_Ops_CorrelationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_CorrelationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_correlation(inputs)
	return __fr.kraksend_ops_correlation(inputs)
});
/**
* | output |
* | --- |
* | "Pending" |
*
* @param {Kraksend_Ops_PendingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_pending = /** @type {((inputs?: Kraksend_Ops_PendingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_PendingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_pending(inputs)
	return __fr.kraksend_ops_pending(inputs)
});
/**
* | output |
* | --- |
* | "Applied" |
*
* @param {Kraksend_Ops_AppliedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_applied = /** @type {((inputs?: Kraksend_Ops_AppliedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_AppliedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_applied(inputs)
	return __fr.kraksend_ops_applied(inputs)
});
/**
* | output |
* | --- |
* | "Occurred" |
*
* @param {Kraksend_Ops_OccurredInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_occurred = /** @type {((inputs?: Kraksend_Ops_OccurredInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_OccurredInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_occurred(inputs)
	return __fr.kraksend_ops_occurred(inputs)
});
/**
* | output |
* | --- |
* | "Received" |
*
* @param {Kraksend_Ops_ReceivedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_received = /** @type {((inputs?: Kraksend_Ops_ReceivedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ReceivedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_received(inputs)
	return __fr.kraksend_ops_received(inputs)
});
/**
* | output |
* | --- |
* | "Last checked" |
*
* @param {Kraksend_Ops_CheckedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_checked = /** @type {((inputs?: Kraksend_Ops_CheckedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_CheckedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_checked(inputs)
	return __fr.kraksend_ops_checked(inputs)
});
/**
* | output |
* | --- |
* | "Provider event ID" |
*
* @param {Kraksend_Ops_Event_IdInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_event_id = /** @type {((inputs?: Kraksend_Ops_Event_IdInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Event_IdInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_event_id(inputs)
	return __fr.kraksend_ops_event_id(inputs)
});
/**
* | output |
* | --- |
* | "Delivery ID" |
*
* @param {Kraksend_Ops_Delivery_IdInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_delivery_id = /** @type {((inputs?: Kraksend_Ops_Delivery_IdInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Delivery_IdInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_delivery_id(inputs)
	return __fr.kraksend_ops_delivery_id(inputs)
});
/**
* | output |
* | --- |
* | "Contact ID" |
*
* @param {Kraksend_Ops_Contact_IdInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_contact_id = /** @type {((inputs?: Kraksend_Ops_Contact_IdInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Contact_IdInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_contact_id(inputs)
	return __fr.kraksend_ops_contact_id(inputs)
});
/**
* | output |
* | --- |
* | "Block email endpoint" |
*
* @param {Kraksend_Ops_Add_SuppressionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_add_suppression = /** @type {((inputs?: Kraksend_Ops_Add_SuppressionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Add_SuppressionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_add_suppression(inputs)
	return __fr.kraksend_ops_add_suppression(inputs)
});
/**
* | output |
* | --- |
* | "Remove suppression" |
*
* @param {Kraksend_Ops_Remove_SuppressionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_remove_suppression = /** @type {((inputs?: Kraksend_Ops_Remove_SuppressionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Remove_SuppressionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_remove_suppression(inputs)
	return __fr.kraksend_ops_remove_suppression(inputs)
});
/**
* | output |
* | --- |
* | "Blocks apply independently of consent, including transactional email. Removing a block does not subscribe a contact or resend messages. Review bounce/complai..." |
*
* @param {Kraksend_Ops_Suppression_WarningInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_suppression_warning = /** @type {((inputs?: Kraksend_Ops_Suppression_WarningInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Suppression_WarningInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_suppression_warning(inputs)
	return __fr.kraksend_ops_suppression_warning(inputs)
});
/**
* | output |
* | --- |
* | "Confirm change" |
*
* @param {Kraksend_Ops_ConfirmInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_confirm = /** @type {((inputs?: Kraksend_Ops_ConfirmInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ConfirmInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_confirm(inputs)
	return __fr.kraksend_ops_confirm(inputs)
});
/**
* | output |
* | --- |
* | "Active" |
*
* @param {Kraksend_Ops_ActiveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_active = /** @type {((inputs?: Kraksend_Ops_ActiveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ActiveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_active(inputs)
	return __fr.kraksend_ops_active(inputs)
});
/**
* | output |
* | --- |
* | "Expired" |
*
* @param {Kraksend_Ops_ExpiredInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_expired = /** @type {((inputs?: Kraksend_Ops_ExpiredInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ExpiredInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_expired(inputs)
	return __fr.kraksend_ops_expired(inputs)
});
/**
* | output |
* | --- |
* | "Expires" |
*
* @param {Kraksend_Ops_ExpiresInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_expires = /** @type {((inputs?: Kraksend_Ops_ExpiresInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ExpiresInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_expires(inputs)
	return __fr.kraksend_ops_expires(inputs)
});
/**
* | output |
* | --- |
* | "Not set" |
*
* @param {Kraksend_Ops_NeverInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_never = /** @type {((inputs?: Kraksend_Ops_NeverInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_NeverInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_never(inputs)
	return __fr.kraksend_ops_never(inputs)
});
/**
* | output |
* | --- |
* | "Purpose" |
*
* @param {Kraksend_Ops_PurposeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_purpose = /** @type {((inputs?: Kraksend_Ops_PurposeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_PurposeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_purpose(inputs)
	return __fr.kraksend_ops_purpose(inputs)
});
/**
* | output |
* | --- |
* | "Actor" |
*
* @param {Kraksend_Ops_ActorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_actor = /** @type {((inputs?: Kraksend_Ops_ActorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ActorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_actor(inputs)
	return __fr.kraksend_ops_actor(inputs)
});
/**
* | output |
* | --- |
* | "Action" |
*
* @param {Kraksend_Ops_ActionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_action = /** @type {((inputs?: Kraksend_Ops_ActionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_ActionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_action(inputs)
	return __fr.kraksend_ops_action(inputs)
});
/**
* | output |
* | --- |
* | "Blocked" |
*
* @param {Kraksend_Ops_AddInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_add = /** @type {((inputs?: Kraksend_Ops_AddInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_AddInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_add(inputs)
	return __fr.kraksend_ops_add(inputs)
});
/**
* | output |
* | --- |
* | "Unblocked" |
*
* @param {Kraksend_Ops_RemoveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_remove = /** @type {((inputs?: Kraksend_Ops_RemoveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_RemoveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_remove(inputs)
	return __fr.kraksend_ops_remove(inputs)
});
/**
* | output |
* | --- |
* | "Previous suppression reason" |
*
* @param {Kraksend_Ops_Previous_ReasonInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_previous_reason = /** @type {((inputs?: Kraksend_Ops_Previous_ReasonInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Previous_ReasonInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_previous_reason(inputs)
	return __fr.kraksend_ops_previous_reason(inputs)
});
/**
* | output |
* | --- |
* | "Audit request ID" |
*
* @param {Kraksend_Ops_Request_IdInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_request_id = /** @type {((inputs?: Kraksend_Ops_Request_IdInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Request_IdInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_request_id(inputs)
	return __fr.kraksend_ops_request_id(inputs)
});
/**
* | output |
* | --- |
* | "Open a campaign's recipients, or enter its campaign ID above, to inspect pending, published and skipped recipients." |
*
* @param {Kraksend_Ops_Recipients_HintInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_recipients_hint = /** @type {((inputs?: Kraksend_Ops_Recipients_HintInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Recipients_HintInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_recipients_hint(inputs)
	return __fr.kraksend_ops_recipients_hint(inputs)
});
/**
* | output |
* | --- |
* | "Queue generation" |
*
* @param {Kraksend_Ops_GenerationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_generation = /** @type {((inputs?: Kraksend_Ops_GenerationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_GenerationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_generation(inputs)
	return __fr.kraksend_ops_generation(inputs)
});
/**
* | output |
* | --- |
* | "Outcome" |
*
* @param {Kraksend_Ops_OutcomeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_outcome = /** @type {((inputs?: Kraksend_Ops_OutcomeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_OutcomeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_outcome(inputs)
	return __fr.kraksend_ops_outcome(inputs)
});
/**
* | output |
* | --- |
* | "Started" |
*
* @param {Kraksend_Ops_StartedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_started = /** @type {((inputs?: Kraksend_Ops_StartedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_StartedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_started(inputs)
	return __fr.kraksend_ops_started(inputs)
});
/**
* | output |
* | --- |
* | "Completed" |
*
* @param {Kraksend_Ops_CompletedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_completed = /** @type {((inputs?: Kraksend_Ops_CompletedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_CompletedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_completed(inputs)
	return __fr.kraksend_ops_completed(inputs)
});
/**
* | output |
* | --- |
* | "ID" |
*
* @param {Kraksend_Ops_IdInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_id = /** @type {((inputs?: Kraksend_Ops_IdInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_IdInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_id(inputs)
	return __fr.kraksend_ops_id(inputs)
});
/**
* | output |
* | --- |
* | "Retryable failure" |
*
* @param {Kraksend_Ops_Outcome_RetryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_outcome_retry = /** @type {((inputs?: Kraksend_Ops_Outcome_RetryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Outcome_RetryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_outcome_retry(inputs)
	return __fr.kraksend_ops_outcome_retry(inputs)
});
/**
* | output |
* | --- |
* | "Permanent failure" |
*
* @param {Kraksend_Ops_Outcome_PermanentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_outcome_permanent = /** @type {((inputs?: Kraksend_Ops_Outcome_PermanentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Outcome_PermanentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_outcome_permanent(inputs)
	return __fr.kraksend_ops_outcome_permanent(inputs)
});
/**
* | output |
* | --- |
* | "Unavailable" |
*
* @param {Kraksend_Ops_Outcome_UnavailableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_outcome_unavailable = /** @type {((inputs?: Kraksend_Ops_Outcome_UnavailableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Outcome_UnavailableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_outcome_unavailable(inputs)
	return __fr.kraksend_ops_outcome_unavailable(inputs)
});
/**
* | output |
* | --- |
* | "Skipped / deferred" |
*
* @param {Kraksend_Ops_Outcome_SkippedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_outcome_skipped = /** @type {((inputs?: Kraksend_Ops_Outcome_SkippedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_Outcome_SkippedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_outcome_skipped(inputs)
	return __fr.kraksend_ops_outcome_skipped(inputs)
});
/**
* | output |
* | --- |
* | "The operation failed. Refresh and review the latest data before retrying; a suppression may have changed." |
*
* @param {Kraksend_Ops_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_ops_failed = /** @type {((inputs?: Kraksend_Ops_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Ops_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_ops_failed(inputs)
	return __fr.kraksend_ops_failed(inputs)
});
/**
* | output |
* | --- |
* | "Close" |
*
* @param {Kraksend_Campaign_CloseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_close = /** @type {((inputs?: Kraksend_Campaign_CloseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_CloseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_close(inputs)
	return __fr.kraksend_campaign_close(inputs)
});
/**
* | output |
* | --- |
* | "Status" |
*
* @param {Kraksend_Campaign_StatusInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_status = /** @type {((inputs?: Kraksend_Campaign_StatusInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_StatusInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_status(inputs)
	return __fr.kraksend_campaign_status(inputs)
});
/**
* | output |
* | --- |
* | "Campaigns" |
*
* @param {Kraksend_Campaign_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_title = /** @type {((inputs?: Kraksend_Campaign_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_title(inputs)
	return __fr.kraksend_campaign_title(inputs)
});
/**
* | output |
* | --- |
* | "Schedule bilingual email for a snapshot of subscribed contacts. Completed means publication finished, not delivery confirmed." |
*
* @param {Kraksend_Campaign_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_description = /** @type {((inputs?: Kraksend_Campaign_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_description(inputs)
	return __fr.kraksend_campaign_description(inputs)
});
/**
* | output |
* | --- |
* | "Create campaign" |
*
* @param {Kraksend_Campaign_CreateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_create = /** @type {((inputs?: Kraksend_Campaign_CreateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_CreateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_create(inputs)
	return __fr.kraksend_campaign_create(inputs)
});
/**
* | output |
* | --- |
* | "Verified sender email" |
*
* @param {Kraksend_Campaign_FromInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_from = /** @type {((inputs?: Kraksend_Campaign_FromInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_FromInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_from(inputs)
	return __fr.kraksend_campaign_from(inputs)
});
/**
* | output |
* | --- |
* | "Subject" |
*
* @param {Kraksend_Campaign_SubjectInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_subject = /** @type {((inputs?: Kraksend_Campaign_SubjectInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_SubjectInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_subject(inputs)
	return __fr.kraksend_campaign_subject(inputs)
});
/**
* | output |
* | --- |
* | "Message" |
*
* @param {Kraksend_Campaign_TextInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_text = /** @type {((inputs?: Kraksend_Campaign_TextInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_TextInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_text(inputs)
	return __fr.kraksend_campaign_text(inputs)
});
/**
* | output |
* | --- |
* | "Manage" |
*
* @param {Kraksend_Campaign_ManageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_manage = /** @type {((inputs?: Kraksend_Campaign_ManageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_ManageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_manage(inputs)
	return __fr.kraksend_campaign_manage(inputs)
});
/**
* | output |
* | --- |
* | "Schedule" |
*
* @param {Kraksend_Campaign_ScheduleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_schedule = /** @type {((inputs?: Kraksend_Campaign_ScheduleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_ScheduleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_schedule(inputs)
	return __fr.kraksend_campaign_schedule(inputs)
});
/**
* | output |
* | --- |
* | "Send at (ISO date with timezone)" |
*
* @param {Kraksend_Campaign_Scheduled_ForInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_scheduled_for = /** @type {((inputs?: Kraksend_Campaign_Scheduled_ForInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_Scheduled_ForInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_scheduled_for(inputs)
	return __fr.kraksend_campaign_scheduled_for(inputs)
});
/**
* | output |
* | --- |
* | "Pause" |
*
* @param {Kraksend_Campaign_PauseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_pause = /** @type {((inputs?: Kraksend_Campaign_PauseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_PauseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_pause(inputs)
	return __fr.kraksend_campaign_pause(inputs)
});
/**
* | output |
* | --- |
* | "Resume" |
*
* @param {Kraksend_Campaign_ResumeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_resume = /** @type {((inputs?: Kraksend_Campaign_ResumeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_ResumeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_resume(inputs)
	return __fr.kraksend_campaign_resume(inputs)
});
/**
* | output |
* | --- |
* | "Cancel campaign" |
*
* @param {Kraksend_Campaign_CancelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_cancel = /** @type {((inputs?: Kraksend_Campaign_CancelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_CancelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_cancel(inputs)
	return __fr.kraksend_campaign_cancel(inputs)
});
/**
* | output |
* | --- |
* | "Confirm cancellation" |
*
* @param {Kraksend_Campaign_Confirm_CancelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_confirm_cancel = /** @type {((inputs?: Kraksend_Campaign_Confirm_CancelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_Confirm_CancelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_confirm_cancel(inputs)
	return __fr.kraksend_campaign_confirm_cancel(inputs)
});
/**
* | output |
* | --- |
* | "Pending messages will be blocked. Messages already accepted by the provider cannot be recalled." |
*
* @param {Kraksend_Campaign_Cancel_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_cancel_description = /** @type {((inputs?: Kraksend_Campaign_Cancel_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_Cancel_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_cancel_description(inputs)
	return __fr.kraksend_campaign_cancel_description(inputs)
});
/**
* | output |
* | --- |
* | "No campaigns yet." |
*
* @param {Kraksend_Campaign_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_empty = /** @type {((inputs?: Kraksend_Campaign_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_empty(inputs)
	return __fr.kraksend_campaign_empty(inputs)
});
/**
* | output |
* | --- |
* | "Delivery report" |
*
* @param {Kraksend_Campaign_ReportingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_reporting = /** @type {((inputs?: Kraksend_Campaign_ReportingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_ReportingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_reporting(inputs)
	return __fr.kraksend_campaign_reporting(inputs)
});
/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Kraksend_Campaign_DraftInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_draft = /** @type {((inputs?: Kraksend_Campaign_DraftInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_DraftInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_draft(inputs)
	return __fr.kraksend_campaign_draft(inputs)
});
/**
* | output |
* | --- |
* | "Scheduled" |
*
* @param {Kraksend_Campaign_ScheduledInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_scheduled = /** @type {((inputs?: Kraksend_Campaign_ScheduledInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_ScheduledInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_scheduled(inputs)
	return __fr.kraksend_campaign_scheduled(inputs)
});
/**
* | output |
* | --- |
* | "Publishing" |
*
* @param {Kraksend_Campaign_RunningInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_running = /** @type {((inputs?: Kraksend_Campaign_RunningInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_RunningInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_running(inputs)
	return __fr.kraksend_campaign_running(inputs)
});
/**
* | output |
* | --- |
* | "Paused" |
*
* @param {Kraksend_Campaign_PausedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_paused = /** @type {((inputs?: Kraksend_Campaign_PausedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_PausedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_paused(inputs)
	return __fr.kraksend_campaign_paused(inputs)
});
/**
* | output |
* | --- |
* | "Cancelled" |
*
* @param {Kraksend_Campaign_CancelledInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_cancelled = /** @type {((inputs?: Kraksend_Campaign_CancelledInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_CancelledInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_cancelled(inputs)
	return __fr.kraksend_campaign_cancelled(inputs)
});
/**
* | output |
* | --- |
* | "Publication completed" |
*
* @param {Kraksend_Campaign_CompletedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_completed = /** @type {((inputs?: Kraksend_Campaign_CompletedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_CompletedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_completed(inputs)
	return __fr.kraksend_campaign_completed(inputs)
});
/**
* | output |
* | --- |
* | "Snapshot recipients" |
*
* @param {Kraksend_Campaign_AudienceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_audience = /** @type {((inputs?: Kraksend_Campaign_AudienceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_AudienceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_audience(inputs)
	return __fr.kraksend_campaign_audience(inputs)
});
/**
* | output |
* | --- |
* | "Pending publication" |
*
* @param {Kraksend_Campaign_PendingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_pending = /** @type {((inputs?: Kraksend_Campaign_PendingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_PendingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_pending(inputs)
	return __fr.kraksend_campaign_pending(inputs)
});
/**
* | output |
* | --- |
* | "Published" |
*
* @param {Kraksend_Campaign_PublishedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_published = /** @type {((inputs?: Kraksend_Campaign_PublishedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_PublishedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_published(inputs)
	return __fr.kraksend_campaign_published(inputs)
});
/**
* | output |
* | --- |
* | "Skipped" |
*
* @param {Kraksend_Campaign_SkippedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_skipped = /** @type {((inputs?: Kraksend_Campaign_SkippedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_SkippedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_skipped(inputs)
	return __fr.kraksend_campaign_skipped(inputs)
});
/**
* | output |
* | --- |
* | "Provider accepted" |
*
* @param {Kraksend_Campaign_AcceptedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_accepted = /** @type {((inputs?: Kraksend_Campaign_AcceptedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_AcceptedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_accepted(inputs)
	return __fr.kraksend_campaign_accepted(inputs)
});
/**
* | output |
* | --- |
* | "Failed" |
*
* @param {Kraksend_Campaign_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_failed = /** @type {((inputs?: Kraksend_Campaign_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_failed(inputs)
	return __fr.kraksend_campaign_failed(inputs)
});
/**
* | output |
* | --- |
* | "Suppressed" |
*
* @param {Kraksend_Campaign_SuppressedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_suppressed = /** @type {((inputs?: Kraksend_Campaign_SuppressedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_SuppressedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_suppressed(inputs)
	return __fr.kraksend_campaign_suppressed(inputs)
});
/**
* | output |
* | --- |
* | "Provider confirmed delivery" |
*
* @param {Kraksend_Campaign_ConfirmedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_confirmed = /** @type {((inputs?: Kraksend_Campaign_ConfirmedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_ConfirmedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_confirmed(inputs)
	return __fr.kraksend_campaign_confirmed(inputs)
});
/**
* | output |
* | --- |
* | "Hard bounced" |
*
* @param {Kraksend_Campaign_Hard_BouncedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_hard_bounced = /** @type {((inputs?: Kraksend_Campaign_Hard_BouncedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_Hard_BouncedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_hard_bounced(inputs)
	return __fr.kraksend_campaign_hard_bounced(inputs)
});
/**
* | output |
* | --- |
* | "Complaints" |
*
* @param {Kraksend_Campaign_ComplainedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_complained = /** @type {((inputs?: Kraksend_Campaign_ComplainedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_ComplainedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_complained(inputs)
	return __fr.kraksend_campaign_complained(inputs)
});
/**
* | output |
* | --- |
* | "English" |
*
* @param {Kraksend_Campaign_EnglishInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_english = /** @type {((inputs?: Kraksend_Campaign_EnglishInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_EnglishInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_english(inputs)
	return __fr.kraksend_campaign_english(inputs)
});
/**
* | output |
* | --- |
* | "French" |
*
* @param {Kraksend_Campaign_FrenchInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_campaign_french = /** @type {((inputs?: Kraksend_Campaign_FrenchInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Campaign_FrenchInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_campaign_french(inputs)
	return __fr.kraksend_campaign_french(inputs)
});
/**
* | output |
* | --- |
* | "Unsubscribe from optional email" |
*
* @param {Kraksend_Unsubscribe_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_unsubscribe_title = /** @type {((inputs?: Kraksend_Unsubscribe_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Unsubscribe_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_unsubscribe_title(inputs)
	return __fr.kraksend_unsubscribe_title(inputs)
});
/**
* | output |
* | --- |
* | "Stop optional email for this contact in this application. Essential emails, such as password resets, will continue." |
*
* @param {Kraksend_Unsubscribe_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_unsubscribe_description = /** @type {((inputs?: Kraksend_Unsubscribe_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Unsubscribe_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_unsubscribe_description(inputs)
	return __fr.kraksend_unsubscribe_description(inputs)
});
/**
* | output |
* | --- |
* | "This unsubscribe link is invalid or has expired." |
*
* @param {Kraksend_Unsubscribe_InvalidInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_unsubscribe_invalid = /** @type {((inputs?: Kraksend_Unsubscribe_InvalidInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Unsubscribe_InvalidInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_unsubscribe_invalid(inputs)
	return __fr.kraksend_unsubscribe_invalid(inputs)
});
/**
* | output |
* | --- |
* | "We could not save your choice. Please try again." |
*
* @param {Kraksend_Unsubscribe_UnavailableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_unsubscribe_unavailable = /** @type {((inputs?: Kraksend_Unsubscribe_UnavailableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Unsubscribe_UnavailableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_unsubscribe_unavailable(inputs)
	return __fr.kraksend_unsubscribe_unavailable(inputs)
});
/**
* | output |
* | --- |
* | "You have unsubscribed from optional email for this application." |
*
* @param {Kraksend_Unsubscribe_SuccessInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_unsubscribe_success = /** @type {((inputs?: Kraksend_Unsubscribe_SuccessInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Unsubscribe_SuccessInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_unsubscribe_success(inputs)
	return __fr.kraksend_unsubscribe_success(inputs)
});
/**
* | output |
* | --- |
* | "Notification contacts" |
*
* @param {Kraksend_Contacts_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_title = /** @type {((inputs?: Kraksend_Contacts_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_title(inputs)
	return __fr.kraksend_contacts_title(inputs)
});
/**
* | output |
* | --- |
* | "Manage recipients for this application. Creating a contact does not subscribe it to optional email." |
*
* @param {Kraksend_Contacts_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_description = /** @type {((inputs?: Kraksend_Contacts_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_description(inputs)
	return __fr.kraksend_contacts_description(inputs)
});
/**
* | output |
* | --- |
* | "Add contact" |
*
* @param {Kraksend_Contacts_CreateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_create = /** @type {((inputs?: Kraksend_Contacts_CreateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_CreateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_create(inputs)
	return __fr.kraksend_contacts_create(inputs)
});
/**
* | output |
* | --- |
* | "Name" |
*
* @param {Kraksend_Contacts_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_name = /** @type {((inputs?: Kraksend_Contacts_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_name(inputs)
	return __fr.kraksend_contacts_name(inputs)
});
/**
* | output |
* | --- |
* | "Email" |
*
* @param {Kraksend_Contacts_EmailInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_email = /** @type {((inputs?: Kraksend_Contacts_EmailInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_EmailInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_email(inputs)
	return __fr.kraksend_contacts_email(inputs)
});
/**
* | output |
* | --- |
* | "Optional email consent" |
*
* @param {Kraksend_Contacts_ConsentInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_consent = /** @type {((inputs?: Kraksend_Contacts_ConsentInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_ConsentInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_consent(inputs)
	return __fr.kraksend_contacts_consent(inputs)
});
/**
* | output |
* | --- |
* | "No consent recorded" |
*
* @param {Kraksend_Contacts_UnknownInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_unknown = /** @type {((inputs?: Kraksend_Contacts_UnknownInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_UnknownInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_unknown(inputs)
	return __fr.kraksend_contacts_unknown(inputs)
});
/**
* | output |
* | --- |
* | "Subscribed" |
*
* @param {Kraksend_Contacts_SubscribedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_subscribed = /** @type {((inputs?: Kraksend_Contacts_SubscribedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_SubscribedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_subscribed(inputs)
	return __fr.kraksend_contacts_subscribed(inputs)
});
/**
* | output |
* | --- |
* | "Unsubscribed" |
*
* @param {Kraksend_Contacts_UnsubscribedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_unsubscribed = /** @type {((inputs?: Kraksend_Contacts_UnsubscribedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_UnsubscribedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_unsubscribed(inputs)
	return __fr.kraksend_contacts_unsubscribed(inputs)
});
/**
* | output |
* | --- |
* | "Unsubscribe" |
*
* @param {Kraksend_Contacts_WithdrawInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_withdraw = /** @type {((inputs?: Kraksend_Contacts_WithdrawInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_WithdrawInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_withdraw(inputs)
	return __fr.kraksend_contacts_withdraw(inputs)
});
/**
* | output |
* | --- |
* | "Save contact" |
*
* @param {Kraksend_Contacts_SaveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_save = /** @type {((inputs?: Kraksend_Contacts_SaveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_SaveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_save(inputs)
	return __fr.kraksend_contacts_save(inputs)
});
/**
* | output |
* | --- |
* | "We could not complete this operation. Please try again." |
*
* @param {Kraksend_Contacts_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_failed = /** @type {((inputs?: Kraksend_Contacts_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_failed(inputs)
	return __fr.kraksend_contacts_failed(inputs)
});
/**
* | output |
* | --- |
* | "Loading contacts…" |
*
* @param {Kraksend_Contacts_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_loading = /** @type {((inputs?: Kraksend_Contacts_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_loading(inputs)
	return __fr.kraksend_contacts_loading(inputs)
});
/**
* | output |
* | --- |
* | "No contacts yet." |
*
* @param {Kraksend_Contacts_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_empty = /** @type {((inputs?: Kraksend_Contacts_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_empty(inputs)
	return __fr.kraksend_contacts_empty(inputs)
});
/**
* | output |
* | --- |
* | "Previous" |
*
* @param {Kraksend_Contacts_PreviousInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_previous = /** @type {((inputs?: Kraksend_Contacts_PreviousInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_PreviousInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_previous(inputs)
	return __fr.kraksend_contacts_previous(inputs)
});
/**
* | output |
* | --- |
* | "Next" |
*
* @param {Kraksend_Contacts_NextInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const kraksend_contacts_next = /** @type {((inputs?: Kraksend_Contacts_NextInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Kraksend_Contacts_NextInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.kraksend_contacts_next(inputs)
	return __fr.kraksend_contacts_next(inputs)
});
/**
* | output |
* | --- |
* | "Color Picker" |
*
* @param {Color_Picker_Preview_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const color_picker_preview_title = /** @type {((inputs?: Color_Picker_Preview_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Color_Picker_Preview_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.color_picker_preview_title(inputs)
	return __fr.color_picker_preview_title(inputs)
});
/**
* | output |
* | --- |
* | "Enter a HEX code or click the swatch to choose a color visually." |
*
* @param {Color_Picker_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const color_picker_preview_description = /** @type {((inputs?: Color_Picker_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Color_Picker_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.color_picker_preview_description(inputs)
	return __fr.color_picker_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Disabled color picker" |
*
* @param {Color_Picker_Preview_DisabledInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const color_picker_preview_disabled = /** @type {((inputs?: Color_Picker_Preview_DisabledInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Color_Picker_Preview_DisabledInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.color_picker_preview_disabled(inputs)
	return __fr.color_picker_preview_disabled(inputs)
});
/**
* | output |
* | --- |
* | "Unsubscribe from email notifications" |
*
* @param {Notification_Unsubscribe_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_unsubscribe_title = /** @type {((inputs?: Notification_Unsubscribe_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Unsubscribe_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_unsubscribe_title(inputs)
	return __fr.notification_unsubscribe_title(inputs)
});
/**
* | output |
* | --- |
* | "Stop all optional notification emails for your account across all organizations and workspaces. Password resets and other essential emails will continue. In-..." |
*
* @param {Notification_Unsubscribe_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_unsubscribe_description = /** @type {((inputs?: Notification_Unsubscribe_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Unsubscribe_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_unsubscribe_description(inputs)
	return __fr.notification_unsubscribe_description(inputs)
});
/**
* | output |
* | --- |
* | "Unsubscribe" |
*
* @param {Notification_Unsubscribe_ActionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_unsubscribe_action = /** @type {((inputs?: Notification_Unsubscribe_ActionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Unsubscribe_ActionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_unsubscribe_action(inputs)
	return __fr.notification_unsubscribe_action(inputs)
});
/**
* | output |
* | --- |
* | "You have unsubscribed from optional email notifications." |
*
* @param {Notification_Unsubscribe_SuccessInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_unsubscribe_success = /** @type {((inputs?: Notification_Unsubscribe_SuccessInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Unsubscribe_SuccessInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_unsubscribe_success(inputs)
	return __fr.notification_unsubscribe_success(inputs)
});
/**
* | output |
* | --- |
* | "This unsubscribe link is invalid or has expired. Use a link from a more recent email or manage notifications in your account." |
*
* @param {Notification_Unsubscribe_InvalidInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_unsubscribe_invalid = /** @type {((inputs?: Notification_Unsubscribe_InvalidInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Unsubscribe_InvalidInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_unsubscribe_invalid(inputs)
	return __fr.notification_unsubscribe_invalid(inputs)
});
/**
* | output |
* | --- |
* | "We could not save your unsubscribe request. Please try again later." |
*
* @param {Notification_Unsubscribe_UnavailableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_unsubscribe_unavailable = /** @type {((inputs?: Notification_Unsubscribe_UnavailableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Unsubscribe_UnavailableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_unsubscribe_unavailable(inputs)
	return __fr.notification_unsubscribe_unavailable(inputs)
});
/**
* | output |
* | --- |
* | "Unsubscribe from email notifications" |
*
* @param {Notification_Unsubscribe_FooterInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const notification_unsubscribe_footer = /** @type {((inputs?: Notification_Unsubscribe_FooterInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Notification_Unsubscribe_FooterInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.notification_unsubscribe_footer(inputs)
	return __fr.notification_unsubscribe_footer(inputs)
});
/**
* | output |
* | --- |
* | "Choose a scenario, then open the assistant. All tool calls and responses are simulated; no data is read or changed. Try @ references, removing context, stopp..." |
*
* @param {Agent_Preview_Demo_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_demo_description = /** @type {((inputs?: Agent_Preview_Demo_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Demo_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_demo_description(inputs)
	return __fr.agent_preview_demo_description(inputs)
});
/**
* | output |
* | --- |
* | "Show me the {scenario} demo." |
*
* @param {Agent_Preview_Demo_PromptInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_demo_prompt = /** @type {((inputs: Agent_Preview_Demo_PromptInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Demo_PromptInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_demo_prompt(inputs)
	return __fr.agent_preview_demo_prompt(inputs)
});
/**
* | output |
* | --- |
* | "Conversation" |
*
* @param {Agent_Preview_ChatInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_chat = /** @type {((inputs?: Agent_Preview_ChatInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_ChatInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_chat(inputs)
	return __fr.agent_preview_chat(inputs)
});
/**
* | output |
* | --- |
* | "Tool chain" |
*
* @param {Agent_Preview_ToolsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_tools = /** @type {((inputs?: Agent_Preview_ToolsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_ToolsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_tools(inputs)
	return __fr.agent_preview_tools(inputs)
});
/**
* | output |
* | --- |
* | "Approval" |
*
* @param {Agent_Preview_ApprovalInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_approval = /** @type {((inputs?: Agent_Preview_ApprovalInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_ApprovalInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_approval(inputs)
	return __fr.agent_preview_approval(inputs)
});
/**
* | output |
* | --- |
* | "Destructive action" |
*
* @param {Agent_Preview_DestructiveInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_destructive = /** @type {((inputs?: Agent_Preview_DestructiveInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_DestructiveInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_destructive(inputs)
	return __fr.agent_preview_destructive(inputs)
});
/**
* | output |
* | --- |
* | "Failed tool" |
*
* @param {Agent_Preview_FailureInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_failure = /** @type {((inputs?: Agent_Preview_FailureInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_FailureInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_failure(inputs)
	return __fr.agent_preview_failure(inputs)
});
/**
* | output |
* | --- |
* | "Service error" |
*
* @param {Agent_Preview_ErrorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_error = /** @type {((inputs?: Agent_Preview_ErrorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_ErrorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_error(inputs)
	return __fr.agent_preview_error(inputs)
});
/**
* | output |
* | --- |
* | "Formatted response" |
*
* @param {Agent_Preview_MarkdownInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_markdown = /** @type {((inputs?: Agent_Preview_MarkdownInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_MarkdownInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_markdown(inputs)
	return __fr.agent_preview_markdown(inputs)
});
/**
* | output |
* | --- |
* | "Simulated tool call using sample data only. No external service is contacted." |
*
* @param {Agent_Preview_Tool_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_tool_description = /** @type {((inputs?: Agent_Preview_Tool_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Tool_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_tool_description(inputs)
	return __fr.agent_preview_tool_description(inputs)
});
/**
* | output |
* | --- |
* | "Search resources" |
*
* @param {Agent_Preview_Search_ToolInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_search_tool = /** @type {((inputs?: Agent_Preview_Search_ToolInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Search_ToolInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_search_tool(inputs)
	return __fr.agent_preview_search_tool(inputs)
});
/**
* | output |
* | --- |
* | "Read onboarding guide" |
*
* @param {Agent_Preview_Read_ToolInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_read_tool = /** @type {((inputs?: Agent_Preview_Read_ToolInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Read_ToolInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_read_tool(inputs)
	return __fr.agent_preview_read_tool(inputs)
});
/**
* | output |
* | --- |
* | "Update onboarding draft" |
*
* @param {Agent_Preview_Update_ToolInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_update_tool = /** @type {((inputs?: Agent_Preview_Update_ToolInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Update_ToolInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_update_tool(inputs)
	return __fr.agent_preview_update_tool(inputs)
});
/**
* | output |
* | --- |
* | "Delete onboarding draft" |
*
* @param {Agent_Preview_Delete_ToolInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_delete_tool = /** @type {((inputs?: Agent_Preview_Delete_ToolInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Delete_ToolInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_delete_tool(inputs)
	return __fr.agent_preview_delete_tool(inputs)
});
/**
* | output |
* | --- |
* | "I found 3 matching resources and read the onboarding guide. It contains 4 sections: introduction, setup, first task, and next steps. I'd recommend adding a s..." |
*
* @param {Agent_Preview_Tools_ResponseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_tools_response = /** @type {((inputs?: Agent_Preview_Tools_ResponseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Tools_ResponseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_tools_response(inputs)
	return __fr.agent_preview_tools_response(inputs)
});
/**
* | output |
* | --- |
* | "The search succeeded, but reading the guide failed in this simulation. You can try the tool chain demo again, or provide another resource with @. No data was..." |
*
* @param {Agent_Preview_Tool_Failure_ResponseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_tool_failure_response = /** @type {((inputs?: Agent_Preview_Tool_Failure_ResponseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Tool_Failure_ResponseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_tool_failure_response(inputs)
	return __fr.agent_preview_tool_failure_response(inputs)
});
/**
* | output |
* | --- |
* | "Approved! The simulated action completed successfully. In a connected application, the tool result would now be available to the assistant. No real data was ..." |
*
* @param {Agent_Preview_Approved_ResponseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_approved_response = /** @type {((inputs?: Agent_Preview_Approved_ResponseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Approved_ResponseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_approved_response(inputs)
	return __fr.agent_preview_approved_response(inputs)
});
/**
* | output |
* | --- |
* | "Cancelled. I won't carry out that action. You can send a different request or choose another demo. No data was changed." |
*
* @param {Agent_Preview_Denied_ResponseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_denied_response = /** @type {((inputs?: Agent_Preview_Denied_ResponseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Denied_ResponseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_denied_response(inputs)
	return __fr.agent_preview_denied_response(inputs)
});
/**
* | output |
* | --- |
* | "Here's a formatted response with a code example you can copy." |
*
* @param {Agent_Preview_Markdown_ResponseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_markdown_response = /** @type {((inputs?: Agent_Preview_Markdown_ResponseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Markdown_ResponseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_markdown_response(inputs)
	return __fr.agent_preview_markdown_response(inputs)
});
/**
* | output |
* | --- |
* | "Use references to give the assistant relevant context. This example is illustrative and does not execute any code." |
*
* @param {Agent_Preview_Markdown_ItemInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_markdown_item = /** @type {((inputs?: Agent_Preview_Markdown_ItemInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Markdown_ItemInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_markdown_item(inputs)
	return __fr.agent_preview_markdown_item(inputs)
});
/**
* | output |
* | --- |
* | "Hello! This is a simulated assistant response—no AI service is connected. I can help you explore the widget, draft a plan, or work with a reference. Try typi..." |
*
* @param {Agent_Preview_Response_IntroInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_response_intro = /** @type {((inputs?: Agent_Preview_Response_IntroInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Response_IntroInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_response_intro(inputs)
	return __fr.agent_preview_response_intro(inputs)
});
/**
* | output |
* | --- |
* | "Here's a sample plan: 1. Define the goal and gather the relevant resources. 2. Break the work into small, reviewable steps. 3. Review the result before makin..." |
*
* @param {Agent_Preview_Response_PlanInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_response_plan = /** @type {((inputs?: Agent_Preview_Response_PlanInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Response_PlanInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_response_plan(inputs)
	return __fr.agent_preview_response_plan(inputs)
});
/**
* | output |
* | --- |
* | "Ready for the next step? Add more detail to your request, or mention a resource with @. This preview only simulates replies; it doesn't read or change any data." |
*
* @param {Agent_Preview_Response_FollowupInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_response_followup = /** @type {((inputs?: Agent_Preview_Response_FollowupInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Response_FollowupInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_response_followup(inputs)
	return __fr.agent_preview_response_followup(inputs)
});
/**
* | output |
* | --- |
* | "You've attached these references: {references}. In a connected application, I could use them to tailor my answer. For this demo, imagine a summary of the key..." |
*
* @param {Agent_Preview_Response_ReferencesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const agent_preview_response_references = /** @type {((inputs: Agent_Preview_Response_ReferencesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Agent_Preview_Response_ReferencesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.agent_preview_response_references(inputs)
	return __fr.agent_preview_response_references(inputs)
});
/**
* | output |
* | --- |
* | "Preview image" |
*
* @param {Effect_Form_Preview_Image_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const effect_form_preview_image_label = /** @type {((inputs?: Effect_Form_Preview_Image_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Effect_Form_Preview_Image_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.effect_form_preview_image_label(inputs)
	return __fr.effect_form_preview_image_label(inputs)
});
/**
* | output |
* | --- |
* | "Yes" |
*
* @param {Data_Table_Preview_TrueInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_true = /** @type {((inputs?: Data_Table_Preview_TrueInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_TrueInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_true(inputs)
	return __fr.data_table_preview_true(inputs)
});
/**
* | output |
* | --- |
* | "No" |
*
* @param {Data_Table_Preview_FalseInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_false = /** @type {((inputs?: Data_Table_Preview_FalseInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_FalseInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_false(inputs)
	return __fr.data_table_preview_false(inputs)
});
/**
* | output |
* | --- |
* | "Shipped" |
*
* @param {Data_Table_Preview_ShippedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_shipped = /** @type {((inputs?: Data_Table_Preview_ShippedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_ShippedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_shipped(inputs)
	return __fr.data_table_preview_shipped(inputs)
});
/**
* | output |
* | --- |
* | "Toggle boolean for {row}" |
*
* @param {Data_Table_Preview_Toggle_BooleanInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_toggle_boolean = /** @type {((inputs: Data_Table_Preview_Toggle_BooleanInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Toggle_BooleanInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_toggle_boolean(inputs)
	return __fr.data_table_preview_toggle_boolean(inputs)
});
/**
* | output |
* | --- |
* | "Kitchen sink" |
*
* @param {Data_Table_Preview_Kitchen_SinkInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_kitchen_sink = /** @type {((inputs?: Data_Table_Preview_Kitchen_SinkInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Kitchen_SinkInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_kitchen_sink(inputs)
	return __fr.data_table_preview_kitchen_sink(inputs)
});
/**
* | output |
* | --- |
* | "Simulate empty state" |
*
* @param {Data_Table_Preview_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_empty = /** @type {((inputs?: Data_Table_Preview_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_empty(inputs)
	return __fr.data_table_preview_empty(inputs)
});
/**
* | output |
* | --- |
* | "Simulate error" |
*
* @param {Data_Table_Preview_ErrorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_error = /** @type {((inputs?: Data_Table_Preview_ErrorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_ErrorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_error(inputs)
	return __fr.data_table_preview_error(inputs)
});
/**
* | output |
* | --- |
* | "Could not load projects." |
*
* @param {Data_Table_Preview_Error_MessageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_error_message = /** @type {((inputs?: Data_Table_Preview_Error_MessageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Error_MessageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_error_message(inputs)
	return __fr.data_table_preview_error_message(inputs)
});
/**
* | output |
* | --- |
* | "Simulate loading" |
*
* @param {Data_Table_Preview_LoadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_loading = /** @type {((inputs?: Data_Table_Preview_LoadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_LoadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_loading(inputs)
	return __fr.data_table_preview_loading(inputs)
});
/**
* | output |
* | --- |
* | "Select Refresh to see how the table updates while keeping the current rows visible." |
*
* @param {Data_Table_Preview_Refresh_HintInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_refresh_hint = /** @type {((inputs?: Data_Table_Preview_Refresh_HintInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Refresh_HintInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_refresh_hint(inputs)
	return __fr.data_table_preview_refresh_hint(inputs)
});
/**
* | output |
* | --- |
* | "Custom cells, grouping, selection, row and group actions, reordering, gallery view, and export in one table." |
*
* @param {Data_Table_Preview_Kitchen_Sink_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_kitchen_sink_description = /** @type {((inputs?: Data_Table_Preview_Kitchen_Sink_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Kitchen_Sink_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_kitchen_sink_description(inputs)
	return __fr.data_table_preview_kitchen_sink_description(inputs)
});
/**
* | output |
* | --- |
* | "Group actions" |
*
* @param {Data_Table_Preview_Group_ActionsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_group_actions = /** @type {((inputs?: Data_Table_Preview_Group_ActionsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Group_ActionsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_group_actions(inputs)
	return __fr.data_table_preview_group_actions(inputs)
});
/**
* | output |
* | --- |
* | "Show group name" |
*
* @param {Data_Table_Preview_Show_Group_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_show_group_name = /** @type {((inputs?: Data_Table_Preview_Show_Group_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Show_Group_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_show_group_name(inputs)
	return __fr.data_table_preview_show_group_name(inputs)
});
/**
* | output |
* | --- |
* | "Group: {group}" |
*
* @param {Data_Table_Preview_Group_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_group_name = /** @type {((inputs: Data_Table_Preview_Group_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Group_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_group_name(inputs)
	return __fr.data_table_preview_group_name(inputs)
});
/**
* | output |
* | --- |
* | "Column types" |
*
* @param {Data_Table_Preview_Column_TypesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_column_types = /** @type {((inputs?: Data_Table_Preview_Column_TypesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Column_TypesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_column_types(inputs)
	return __fr.data_table_preview_column_types(inputs)
});
/**
* | output |
* | --- |
* | "Each column demonstrates its named type, including empty values. Date-times use UTC. Lists can display names or icons. Toggle a boolean or open an editable l..." |
*
* @param {Data_Table_Preview_Column_Types_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_column_types_description = /** @type {((inputs?: Data_Table_Preview_Column_Types_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Column_Types_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_column_types_description(inputs)
	return __fr.data_table_preview_column_types_description(inputs)
});
/**
* | output |
* | --- |
* | "No items" |
*
* @param {Data_Table_Preview_No_ItemsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_no_items = /** @type {((inputs?: Data_Table_Preview_No_ItemsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_No_ItemsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_no_items(inputs)
	return __fr.data_table_preview_no_items(inputs)
});
/**
* | output |
* | --- |
* | "Manage members" |
*
* @param {Data_Table_Preview_Manage_MembersInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_manage_members = /** @type {((inputs?: Data_Table_Preview_Manage_MembersInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Manage_MembersInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_manage_members(inputs)
	return __fr.data_table_preview_manage_members(inputs)
});
/**
* | output |
* | --- |
* | "Member actions" |
*
* @param {Data_Table_Preview_Member_ActionsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_member_actions = /** @type {((inputs?: Data_Table_Preview_Member_ActionsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Member_ActionsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_member_actions(inputs)
	return __fr.data_table_preview_member_actions(inputs)
});
/**
* | output |
* | --- |
* | "User" |
*
* @param {Data_Table_Preview_UserInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_user = /** @type {((inputs?: Data_Table_Preview_UserInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_UserInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_user(inputs)
	return __fr.data_table_preview_user(inputs)
});
/**
* | output |
* | --- |
* | "Categories" |
*
* @param {Data_Table_Preview_CategoriesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_categories = /** @type {((inputs?: Data_Table_Preview_CategoriesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_CategoriesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_categories(inputs)
	return __fr.data_table_preview_categories(inputs)
});
/**
* | output |
* | --- |
* | "Product" |
*
* @param {Data_Table_Preview_Category_ProductInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_category_product = /** @type {((inputs?: Data_Table_Preview_Category_ProductInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Category_ProductInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_category_product(inputs)
	return __fr.data_table_preview_category_product(inputs)
});
/**
* | output |
* | --- |
* | "Growth" |
*
* @param {Data_Table_Preview_Category_GrowthInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_category_growth = /** @type {((inputs?: Data_Table_Preview_Category_GrowthInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Category_GrowthInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_category_growth(inputs)
	return __fr.data_table_preview_category_growth(inputs)
});
/**
* | output |
* | --- |
* | "Platform" |
*
* @param {Data_Table_Preview_Category_PlatformInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_category_platform = /** @type {((inputs?: Data_Table_Preview_Category_PlatformInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Category_PlatformInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_category_platform(inputs)
	return __fr.data_table_preview_category_platform(inputs)
});
/**
* | output |
* | --- |
* | "Impersonate" |
*
* @param {Data_Table_Preview_ImpersonateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_impersonate = /** @type {((inputs?: Data_Table_Preview_ImpersonateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_ImpersonateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_impersonate(inputs)
	return __fr.data_table_preview_impersonate(inputs)
});
/**
* | output |
* | --- |
* | "Ban" |
*
* @param {Data_Table_Preview_BanInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_ban = /** @type {((inputs?: Data_Table_Preview_BanInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_BanInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_ban(inputs)
	return __fr.data_table_preview_ban(inputs)
});
/**
* | output |
* | --- |
* | "{action} selected for {name} in row {row}." |
*
* @param {Data_Table_Preview_Member_Action_StatusInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_member_action_status = /** @type {((inputs: Data_Table_Preview_Member_Action_StatusInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Member_Action_StatusInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_member_action_status(inputs)
	return __fr.data_table_preview_member_action_status(inputs)
});
/**
* | output |
* | --- |
* | "List (icons)" |
*
* @param {Data_Table_Preview_List_IconsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_list_icons = /** @type {((inputs?: Data_Table_Preview_List_IconsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_List_IconsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_list_icons(inputs)
	return __fr.data_table_preview_list_icons(inputs)
});
/**
* | output |
* | --- |
* | "List (editable)" |
*
* @param {Data_Table_Preview_List_EditableInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_list_editable = /** @type {((inputs?: Data_Table_Preview_List_EditableInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_List_EditableInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_list_editable(inputs)
	return __fr.data_table_preview_list_editable(inputs)
});
/**
* | output |
* | --- |
* | "Members" |
*
* @param {Data_Table_Preview_MembersInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_members = /** @type {((inputs?: Data_Table_Preview_MembersInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_MembersInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_members(inputs)
	return __fr.data_table_preview_members(inputs)
});
/**
* | output |
* | --- |
* | "Updated at (UTC)" |
*
* @param {Data_Table_Preview_Updated_AtInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const data_table_preview_updated_at = /** @type {((inputs?: Data_Table_Preview_Updated_AtInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Data_Table_Preview_Updated_AtInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.data_table_preview_updated_at(inputs)
	return __fr.data_table_preview_updated_at(inputs)
});
/**
* | output |
* | --- |
* | "Error Component" |
*
* @param {Error_Preview_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const error_preview_title = /** @type {((inputs?: Error_Preview_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Preview_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.error_preview_title(inputs)
	return __fr.error_preview_title(inputs)
});
/**
* | output |
* | --- |
* | "Copy a sample error report or try a full page refresh. The home link returns to the site homepage." |
*
* @param {Error_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const error_preview_description = /** @type {((inputs?: Error_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.error_preview_description(inputs)
	return __fr.error_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "We couldn't load this example. Try refreshing the page, or copy the error details to share with support." |
*
* @param {Error_Preview_MessageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const error_preview_message = /** @type {((inputs?: Error_Preview_MessageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Preview_MessageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.error_preview_message(inputs)
	return __fr.error_preview_message(inputs)
});
/**
* | output |
* | --- |
* | "Home page" |
*
* @param {Home_PageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_page = /** @type {((inputs?: Home_PageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_PageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_page(inputs)
	return __fr.home_page(inputs)
});
/**
* | output |
* | --- |
* | "About page" |
*
* @param {About_PageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const about_page = /** @type {((inputs?: About_PageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<About_PageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.about_page(inputs)
	return __fr.about_page(inputs)
});
/**
* | output |
* | --- |
* | "Welcome to your i18n app." |
*
* @param {Example_MessageInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const example_message = /** @type {((inputs?: Example_MessageInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Example_MessageInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.example_message(inputs)
	return __fr.example_message(inputs)
});
/**
* | output |
* | --- |
* | "Language" |
*
* @param {Language_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const language_label = /** @type {((inputs?: Language_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Language_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.language_label(inputs)
	return __fr.language_label(inputs)
});
/**
* | output |
* | --- |
* | "Current locale: {locale}" |
*
* @param {Current_LocaleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const current_locale = /** @type {((inputs: Current_LocaleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Current_LocaleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.current_locale(inputs)
	return __fr.current_locale(inputs)
});
/**
* | output |
* | --- |
* | "Learn Paraglide JS" |
*
* @param {Learn_RouterInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const learn_router = /** @type {((inputs?: Learn_RouterInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Learn_RouterInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.learn_router(inputs)
	return __fr.learn_router(inputs)
});
/**
* | output |
* | --- |
* | "Registry" |
*
* @param {App_NameInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const app_name = /** @type {((inputs?: App_NameInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<App_NameInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.app_name(inputs)
	return __fr.app_name(inputs)
});
/**
* | output |
* | --- |
* | "Brand preview" |
*
* @param {Brand_PreviewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_preview = /** @type {((inputs?: Brand_PreviewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_PreviewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_preview(inputs)
	return __fr.brand_preview(inputs)
});
/**
* | output |
* | --- |
* | "Back to home" |
*
* @param {Brand_Back_HomeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_back_home = /** @type {((inputs?: Brand_Back_HomeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Back_HomeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_back_home(inputs)
	return __fr.brand_back_home(inputs)
});
/**
* | output |
* | --- |
* | "KrakStack identity" |
*
* @param {Brand_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_title = /** @type {((inputs?: Brand_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_title(inputs)
	return __fr.brand_title(inputs)
});
/**
* | output |
* | --- |
* | "A monochrome stack and a Geist wordmark for KrakStack. Each project and module has its own icon and accent color." |
*
* @param {Brand_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_description = /** @type {((inputs?: Brand_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_description(inputs)
	return __fr.brand_description(inputs)
});
/**
* | output |
* | --- |
* | "Light background" |
*
* @param {Brand_LightInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_light = /** @type {((inputs?: Brand_LightInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_LightInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_light(inputs)
	return __fr.brand_light(inputs)
});
/**
* | output |
* | --- |
* | "Dark background" |
*
* @param {Brand_DarkInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_dark = /** @type {((inputs?: Brand_DarkInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_DarkInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_dark(inputs)
	return __fr.brand_dark(inputs)
});
/**
* | output |
* | --- |
* | "Auth" |
*
* @param {Brand_AuthInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_auth = /** @type {((inputs?: Brand_AuthInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_AuthInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_auth(inputs)
	return __fr.brand_auth(inputs)
});
/**
* | output |
* | --- |
* | "Uptime" |
*
* @param {Brand_UptimeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_uptime = /** @type {((inputs?: Brand_UptimeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_UptimeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_uptime(inputs)
	return __fr.brand_uptime(inputs)
});
/**
* | output |
* | --- |
* | "Template" |
*
* @param {Brand_TemplateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_template = /** @type {((inputs?: Brand_TemplateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_TemplateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_template(inputs)
	return __fr.brand_template(inputs)
});
/**
* | output |
* | --- |
* | "Analytics" |
*
* @param {Brand_AnalyticsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_analytics = /** @type {((inputs?: Brand_AnalyticsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_AnalyticsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_analytics(inputs)
	return __fr.brand_analytics(inputs)
});
/**
* | output |
* | --- |
* | "Webhooks" |
*
* @param {Brand_WebhooksInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_webhooks = /** @type {((inputs?: Brand_WebhooksInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_WebhooksInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_webhooks(inputs)
	return __fr.brand_webhooks(inputs)
});
/**
* | output |
* | --- |
* | "Assets" |
*
* @param {Brand_AssetsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_assets = /** @type {((inputs?: Brand_AssetsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_AssetsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_assets(inputs)
	return __fr.brand_assets(inputs)
});
/**
* | output |
* | --- |
* | "Notifications" |
*
* @param {Brand_NotificationsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_notifications = /** @type {((inputs?: Brand_NotificationsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_NotificationsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_notifications(inputs)
	return __fr.brand_notifications(inputs)
});
/**
* | output |
* | --- |
* | "GitHub organization kit" |
*
* @param {Brand_Github_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_github_title = /** @type {((inputs?: Brand_Github_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Github_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_github_title(inputs)
	return __fr.brand_github_title(inputs)
});
/**
* | output |
* | --- |
* | "Profile artwork and copy for @krakstack." |
*
* @param {Brand_Github_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_github_description = /** @type {((inputs?: Brand_Github_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Github_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_github_description(inputs)
	return __fr.brand_github_description(inputs)
});
/**
* | output |
* | --- |
* | "Profile banner" |
*
* @param {Brand_Github_BannerInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_github_banner = /** @type {((inputs?: Brand_Github_BannerInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Github_BannerInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_github_banner(inputs)
	return __fr.brand_github_banner(inputs)
});
/**
* | output |
* | --- |
* | "Organization avatar" |
*
* @param {Brand_Github_AvatarInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_github_avatar = /** @type {((inputs?: Brand_Github_AvatarInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Github_AvatarInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_github_avatar(inputs)
	return __fr.brand_github_avatar(inputs)
});
/**
* | output |
* | --- |
* | "Profile README" |
*
* @param {Brand_Github_ReadmeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_github_readme = /** @type {((inputs?: Brand_Github_ReadmeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Github_ReadmeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_github_readme(inputs)
	return __fr.brand_github_readme(inputs)
});
/**
* | output |
* | --- |
* | "GitHub setup guide" |
*
* @param {Brand_Github_GuideInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_github_guide = /** @type {((inputs?: Brand_Github_GuideInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Github_GuideInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_github_guide(inputs)
	return __fr.brand_github_guide(inputs)
});
/**
* | output |
* | --- |
* | "Monochrome logo (SVG)" |
*
* @param {Brand_Github_LogoInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_github_logo = /** @type {((inputs?: Brand_Github_LogoInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Github_LogoInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_github_logo(inputs)
	return __fr.brand_github_logo(inputs)
});
/**
* | output |
* | --- |
* | "Download {asset} ({format})" |
*
* @param {Brand_Download_ArtworkInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const brand_download_artwork = /** @type {((inputs: Brand_Download_ArtworkInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Download_ArtworkInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.brand_download_artwork(inputs)
	return __fr.brand_download_artwork(inputs)
});
/**
* | output |
* | --- |
* | "Search registry..." |
*
* @param {Registry_Search_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_placeholder = /** @type {((inputs?: Registry_Search_PlaceholderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_PlaceholderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_placeholder(inputs)
	return __fr.registry_search_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "Registry search" |
*
* @param {Registry_Search_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_title = /** @type {((inputs?: Registry_Search_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_title(inputs)
	return __fr.registry_search_title(inputs)
});
/**
* | output |
* | --- |
* | "Search registry items and open their documentation." |
*
* @param {Registry_Search_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_description = /** @type {((inputs?: Registry_Search_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_description(inputs)
	return __fr.registry_search_description(inputs)
});
/**
* | output |
* | --- |
* | "Search registry items..." |
*
* @param {Registry_Search_Input_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_input_placeholder = /** @type {((inputs?: Registry_Search_Input_PlaceholderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_Input_PlaceholderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_input_placeholder(inputs)
	return __fr.registry_search_input_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "No registry items found." |
*
* @param {Registry_Search_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_empty = /** @type {((inputs?: Registry_Search_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_empty(inputs)
	return __fr.registry_search_empty(inputs)
});
/**
* | output |
* | --- |
* | "Notifications" |
*
* @param {Registry_Search_Section_NotificationsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_section_notifications = /** @type {((inputs?: Registry_Search_Section_NotificationsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_Section_NotificationsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_section_notifications(inputs)
	return __fr.registry_search_section_notifications(inputs)
});
/**
* | output |
* | --- |
* | "Notification Service" |
*
* @param {Registry_Search_Notification_ServiceInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_notification_service = /** @type {((inputs?: Registry_Search_Notification_ServiceInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_Notification_ServiceInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_notification_service(inputs)
	return __fr.registry_search_notification_service(inputs)
});
/**
* | output |
* | --- |
* | "Legacy Effect dispatcher. Use @krak-stack/notifications for durable delivery." |
*
* @param {Registry_Search_Notification_Service_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_notification_service_description = /** @type {((inputs?: Registry_Search_Notification_Service_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_Notification_Service_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_notification_service_description(inputs)
	return __fr.registry_search_notification_service_description(inputs)
});
/**
* | output |
* | --- |
* | "SES Channel" |
*
* @param {Registry_Search_Ses_ChannelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_ses_channel = /** @type {((inputs?: Registry_Search_Ses_ChannelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_Ses_ChannelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_ses_channel(inputs)
	return __fr.registry_search_ses_channel(inputs)
});
/**
* | output |
* | --- |
* | "Legacy SES channel for the direct dispatcher. Use the package SES adapter for durable delivery." |
*
* @param {Registry_Search_Ses_Channel_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_search_ses_channel_description = /** @type {((inputs?: Registry_Search_Ses_Channel_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Search_Ses_Channel_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_search_ses_channel_description(inputs)
	return __fr.registry_search_ses_channel_description(inputs)
});
/**
* | output |
* | --- |
* | "New" |
*
* @param {Registry_NewInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_new = /** @type {((inputs?: Registry_NewInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_NewInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_new(inputs)
	return __fr.registry_new(inputs)
});
/**
* | output |
* | --- |
* | "Last updated {date}" |
*
* @param {Registry_Last_UpdatedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const registry_last_updated = /** @type {((inputs: Registry_Last_UpdatedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Registry_Last_UpdatedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.registry_last_updated(inputs)
	return __fr.registry_last_updated(inputs)
});
/**
* | output |
* | --- |
* | "Clear search" |
*
* @param {Table_Clear_SearchInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const table_clear_search = /** @type {((inputs?: Table_Clear_SearchInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Table_Clear_SearchInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.table_clear_search(inputs)
	return __fr.table_clear_search(inputs)
});
/**
* | output |
* | --- |
* | "Open-source developer tools" |
*
* @param {Home_EyebrowInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_eyebrow = /** @type {((inputs?: Home_EyebrowInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_EyebrowInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_eyebrow(inputs)
	return __fr.home_eyebrow(inputs)
});
/**
* | output |
* | --- |
* | "A shared toolkit for developers" |
*
* @param {Home_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_title = /** @type {((inputs?: Home_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_title(inputs)
	return __fr.home_title(inputs)
});
/**
* | output |
* | --- |
* | "Use reusable tools and documented best practices to build and run applications, from accessible interfaces to backend services and infrastructure." |
*
* @param {Home_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_description = /** @type {((inputs?: Home_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_description(inputs)
	return __fr.home_description(inputs)
});
/**
* | output |
* | --- |
* | "Documentation" |
*
* @param {Home_Nav_DocsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_nav_docs = /** @type {((inputs?: Home_Nav_DocsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Nav_DocsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_nav_docs(inputs)
	return __fr.home_nav_docs(inputs)
});
/**
* | output |
* | --- |
* | "Main navigation" |
*
* @param {Home_Primary_NavigationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_primary_navigation = /** @type {((inputs?: Home_Primary_NavigationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Primary_NavigationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_primary_navigation(inputs)
	return __fr.home_primary_navigation(inputs)
});
/**
* | output |
* | --- |
* | "Projects" |
*
* @param {Home_Nav_ProjectsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_nav_projects = /** @type {((inputs?: Home_Nav_ProjectsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Nav_ProjectsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_nav_projects(inputs)
	return __fr.home_nav_projects(inputs)
});
/**
* | output |
* | --- |
* | "Previews" |
*
* @param {Home_Nav_PreviewsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_nav_previews = /** @type {((inputs?: Home_Nav_PreviewsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Nav_PreviewsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_nav_previews(inputs)
	return __fr.home_nav_previews(inputs)
});
/**
* | output |
* | --- |
* | "Component gallery" |
*
* @param {Home_Previews_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_previews_title = /** @type {((inputs?: Home_Previews_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Previews_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_previews_title(inputs)
	return __fr.home_previews_title(inputs)
});
/**
* | output |
* | --- |
* | "{title}: View docs" |
*
* @param {Home_Demo_View_DocsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_demo_view_docs = /** @type {((inputs: Home_Demo_View_DocsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Demo_View_DocsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_demo_view_docs(inputs)
	return __fr.home_demo_view_docs(inputs)
});
/**
* | output |
* | --- |
* | "Try the components" |
*
* @param {Home_Gallery_ActionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_action = /** @type {((inputs?: Home_Gallery_ActionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_ActionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_action(inputs)
	return __fr.home_gallery_action(inputs)
});
/**
* | output |
* | --- |
* | "Code Block" |
*
* @param {Home_Gallery_CodeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_code = /** @type {((inputs?: Home_Gallery_CodeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_CodeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_code(inputs)
	return __fr.home_gallery_code(inputs)
});
/**
* | output |
* | --- |
* | "File Picker" |
*
* @param {Home_Gallery_FilesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_files = /** @type {((inputs?: Home_Gallery_FilesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_FilesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_files(inputs)
	return __fr.home_gallery_files(inputs)
});
/**
* | output |
* | --- |
* | "Files stay in this browser tab." |
*
* @param {Home_Gallery_Files_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_files_description = /** @type {((inputs?: Home_Gallery_Files_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Files_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_files_description(inputs)
	return __fr.home_gallery_files_description(inputs)
});
/**
* | output |
* | --- |
* | "Rich Text Editor" |
*
* @param {Home_Gallery_EditorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_editor = /** @type {((inputs?: Home_Gallery_EditorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_EditorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_editor(inputs)
	return __fr.home_gallery_editor(inputs)
});
/**
* | output |
* | --- |
* | "A note for the team Try selecting some text and changing its format. You can also write a note of your own." |
*
* @param {Home_Gallery_Editor_SampleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_editor_sample = /** @type {((inputs?: Home_Gallery_Editor_SampleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Editor_SampleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_editor_sample(inputs)
	return __fr.home_gallery_editor_sample(inputs)
});
/**
* | output |
* | --- |
* | "Date and Time Inputs" |
*
* @param {Home_Gallery_ScheduleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_schedule = /** @type {((inputs?: Home_Gallery_ScheduleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_ScheduleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_schedule(inputs)
	return __fr.home_gallery_schedule(inputs)
});
/**
* | output |
* | --- |
* | "Date" |
*
* @param {Home_Gallery_DateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_date = /** @type {((inputs?: Home_Gallery_DateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_DateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_date(inputs)
	return __fr.home_gallery_date(inputs)
});
/**
* | output |
* | --- |
* | "Time" |
*
* @param {Home_Gallery_TimeInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_time = /** @type {((inputs?: Home_Gallery_TimeInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_TimeInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_time(inputs)
	return __fr.home_gallery_time(inputs)
});
/**
* | output |
* | --- |
* | "Color Input" |
*
* @param {Home_Gallery_ColorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_color = /** @type {((inputs?: Home_Gallery_ColorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_ColorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_color(inputs)
	return __fr.home_gallery_color(inputs)
});
/**
* | output |
* | --- |
* | "Use {color}" |
*
* @param {Home_Gallery_Use_ColorInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_use_color = /** @type {((inputs: Home_Gallery_Use_ColorInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Use_ColorInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_use_color(inputs)
	return __fr.home_gallery_use_color(inputs)
});
/**
* | output |
* | --- |
* | "QR Code" |
*
* @param {Home_Gallery_QrInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_qr = /** @type {((inputs?: Home_Gallery_QrInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_QrInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_qr(inputs)
	return __fr.home_gallery_qr(inputs)
});
/**
* | output |
* | --- |
* | "Identicon Studio" |
*
* @param {Home_Gallery_IdenticonInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_identicon = /** @type {((inputs?: Home_Gallery_IdenticonInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_IdenticonInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_identicon(inputs)
	return __fr.home_gallery_identicon(inputs)
});
/**
* | output |
* | --- |
* | "Avatar seed" |
*
* @param {Home_Gallery_SeedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_seed = /** @type {((inputs?: Home_Gallery_SeedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_SeedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_seed(inputs)
	return __fr.home_gallery_seed(inputs)
});
/**
* | output |
* | --- |
* | "Drag to Reorder" |
*
* @param {Home_Gallery_PlaylistInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_playlist = /** @type {((inputs?: Home_Gallery_PlaylistInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_PlaylistInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_playlist(inputs)
	return __fr.home_gallery_playlist(inputs)
});
/**
* | output |
* | --- |
* | "Late Night Build" |
*
* @param {Home_Gallery_Track_BlueInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_track_blue = /** @type {((inputs?: Home_Gallery_Track_BlueInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Track_BlueInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_track_blue(inputs)
	return __fr.home_gallery_track_blue(inputs)
});
/**
* | output |
* | --- |
* | "Green Lights" |
*
* @param {Home_Gallery_Track_GreenInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_track_green = /** @type {((inputs?: Home_Gallery_Track_GreenInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Track_GreenInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_track_green(inputs)
	return __fr.home_gallery_track_green(inputs)
});
/**
* | output |
* | --- |
* | "Midnight Merge" |
*
* @param {Home_Gallery_Track_PurpleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_track_purple = /** @type {((inputs?: Home_Gallery_Track_PurpleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Track_PurpleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_track_purple(inputs)
	return __fr.home_gallery_track_purple(inputs)
});
/**
* | output |
* | --- |
* | "Animated Counter" |
*
* @param {Home_Gallery_CounterInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_counter = /** @type {((inputs?: Home_Gallery_CounterInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_CounterInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_counter(inputs)
	return __fr.home_gallery_counter(inputs)
});
/**
* | output |
* | --- |
* | "Add 25" |
*
* @param {Home_Gallery_Counter_IncrementInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_counter_increment = /** @type {((inputs?: Home_Gallery_Counter_IncrementInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Counter_IncrementInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_counter_increment(inputs)
	return __fr.home_gallery_counter_increment(inputs)
});
/**
* | output |
* | --- |
* | "Choice Cards" |
*
* @param {Home_Gallery_Choice_CardsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_choice_cards = /** @type {((inputs?: Home_Gallery_Choice_CardsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Choice_CardsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_choice_cards(inputs)
	return __fr.home_gallery_choice_cards(inputs)
});
/**
* | output |
* | --- |
* | "Phone Number Input" |
*
* @param {Home_Gallery_Phone_NumberInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_phone_number = /** @type {((inputs?: Home_Gallery_Phone_NumberInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_Phone_NumberInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_phone_number(inputs)
	return __fr.home_gallery_phone_number(inputs)
});
/**
* | output |
* | --- |
* | "Time Zone Picker" |
*
* @param {Home_Gallery_TimezoneInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_gallery_timezone = /** @type {((inputs?: Home_Gallery_TimezoneInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Gallery_TimezoneInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_gallery_timezone(inputs)
	return __fr.home_gallery_timezone(inputs)
});
/**
* | output |
* | --- |
* | "Open menu" |
*
* @param {Home_MenuInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_menu = /** @type {((inputs?: Home_MenuInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_MenuInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_menu(inputs)
	return __fr.home_menu(inputs)
});
/**
* | output |
* | --- |
* | "Browse the registry" |
*
* @param {Home_Browse_RegistryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_browse_registry = /** @type {((inputs?: Home_Browse_RegistryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Browse_RegistryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_browse_registry(inputs)
	return __fr.home_browse_registry(inputs)
});
/**
* | output |
* | --- |
* | "GitHub" |
*
* @param {Home_View_GithubInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_view_github = /** @type {((inputs?: Home_View_GithubInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_View_GithubInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_view_github(inputs)
	return __fr.home_view_github(inputs)
});
/**
* | output |
* | --- |
* | "Registry at a glance" |
*
* @param {Home_Registry_TotalsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_registry_totals = /** @type {((inputs?: Home_Registry_TotalsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Registry_TotalsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_registry_totals(inputs)
	return __fr.home_registry_totals(inputs)
});
/**
* | output |
* | --- |
* | "App patterns" |
*
* @param {Home_Preview_TemplateInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_preview_template = /** @type {((inputs?: Home_Preview_TemplateInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Preview_TemplateInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_preview_template(inputs)
	return __fr.home_preview_template(inputs)
});
/**
* | output |
* | --- |
* | "Install focused components and services through shadcn, import the package directly, or review every line and change anything." |
*
* @param {Home_Capability_Install_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_capability_install_description = /** @type {((inputs?: Home_Capability_Install_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Capability_Install_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_capability_install_description(inputs)
	return __fr.home_capability_install_description(inputs)
});
/**
* | output |
* | --- |
* | "Registry metrics" |
*
* @param {Stats_Card_Preview_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stats_card_preview_label = /** @type {((inputs?: Stats_Card_Preview_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stats_Card_Preview_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stats_card_preview_label(inputs)
	return __fr.stats_card_preview_label(inputs)
});
/**
* | output |
* | --- |
* | "Standalone card" |
*
* @param {Stats_Card_Preview_StandaloneInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stats_card_preview_standalone = /** @type {((inputs?: Stats_Card_Preview_StandaloneInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stats_Card_Preview_StandaloneInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stats_card_preview_standalone(inputs)
	return __fr.stats_card_preview_standalone(inputs)
});
/**
* | output |
* | --- |
* | "Connected metric tabs" |
*
* @param {Stats_Card_Preview_TabsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stats_card_preview_tabs = /** @type {((inputs?: Stats_Card_Preview_TabsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stats_Card_Preview_TabsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stats_card_preview_tabs(inputs)
	return __fr.stats_card_preview_tabs(inputs)
});
/**
* | output |
* | --- |
* | "Connected metric grid" |
*
* @param {Stats_Card_Preview_GridInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const stats_card_preview_grid = /** @type {((inputs?: Stats_Card_Preview_GridInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Stats_Card_Preview_GridInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.stats_card_preview_grid(inputs)
	return __fr.stats_card_preview_grid(inputs)
});
/**
* | output |
* | --- |
* | "Components" |
*
* @param {Home_Stats_Components_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_stats_components_title = /** @type {((inputs?: Home_Stats_Components_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Stats_Components_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_stats_components_title(inputs)
	return __fr.home_stats_components_title(inputs)
});
/**
* | output |
* | --- |
* | "Registry UI blocks ready to install with shadcn." |
*
* @param {Home_Stats_Components_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_stats_components_description = /** @type {((inputs?: Home_Stats_Components_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Stats_Components_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_stats_components_description(inputs)
	return __fr.home_stats_components_description(inputs)
});
/**
* | output |
* | --- |
* | "Services" |
*
* @param {Home_Stats_Services_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_stats_services_title = /** @type {((inputs?: Home_Stats_Services_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Stats_Services_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_stats_services_title(inputs)
	return __fr.home_stats_services_title(inputs)
});
/**
* | output |
* | --- |
* | "Backend and infrastructure registry entries." |
*
* @param {Home_Stats_Services_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_stats_services_description = /** @type {((inputs?: Home_Stats_Services_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Stats_Services_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_stats_services_description(inputs)
	return __fr.home_stats_services_description(inputs)
});
/**
* | output |
* | --- |
* | "Total registry items" |
*
* @param {Home_Stats_Total_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_stats_total_title = /** @type {((inputs?: Home_Stats_Total_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Stats_Total_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_stats_total_title(inputs)
	return __fr.home_stats_total_title(inputs)
});
/**
* | output |
* | --- |
* | "Components, services, libraries, and configuration starters." |
*
* @param {Home_Stats_Total_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const home_stats_total_description = /** @type {((inputs?: Home_Stats_Total_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Home_Stats_Total_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.home_stats_total_description(inputs)
	return __fr.home_stats_total_description(inputs)
});
/**
* | output |
* | --- |
* | "View docs" |
*
* @param {View_DocsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const view_docs = /** @type {((inputs?: View_DocsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<View_DocsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.view_docs(inputs)
	return __fr.view_docs(inputs)
});
/**
* | output |
* | --- |
* | "KrakStack on GitHub" |
*
* @param {Krakstack_Repositories_HeadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const krakstack_repositories_heading = /** @type {((inputs?: Krakstack_Repositories_HeadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Krakstack_Repositories_HeadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.krakstack_repositories_heading(inputs)
	return __fr.krakstack_repositories_heading(inputs)
});
/**
* | output |
* | --- |
* | "Packages" |
*
* @param {Krakstack_Packages_HeadingInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const krakstack_packages_heading = /** @type {((inputs?: Krakstack_Packages_HeadingInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Krakstack_Packages_HeadingInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.krakstack_packages_heading(inputs)
	return __fr.krakstack_packages_heading(inputs)
});
/**
* | output |
* | --- |
* | "KrakStack Template" |
*
* @param {Krakstack_Site_Template_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const krakstack_site_template_title = /** @type {((inputs?: Krakstack_Site_Template_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Krakstack_Site_Template_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.krakstack_site_template_title(inputs)
	return __fr.krakstack_site_template_title(inputs)
});
/**
* | output |
* | --- |
* | "Full-stack TanStack Start starter project on GitHub." |
*
* @param {Krakstack_Site_Template_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const krakstack_site_template_description = /** @type {((inputs?: Krakstack_Site_Template_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Krakstack_Site_Template_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.krakstack_site_template_description(inputs)
	return __fr.krakstack_site_template_description(inputs)
});
/**
* | output |
* | --- |
* | "Pagination" |
*
* @param {Pagination_Preview_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const pagination_preview_title = /** @type {((inputs?: Pagination_Preview_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pagination_Preview_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.pagination_preview_title(inputs)
	return __fr.pagination_preview_title(inputs)
});
/**
* | output |
* | --- |
* | "Controlled page navigation with page-size selection, result summaries, and responsive layouts." |
*
* @param {Pagination_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const pagination_preview_description = /** @type {((inputs?: Pagination_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pagination_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.pagination_preview_description(inputs)
	return __fr.pagination_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Full layout" |
*
* @param {Pagination_Preview_FullInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const pagination_preview_full = /** @type {((inputs?: Pagination_Preview_FullInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pagination_Preview_FullInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.pagination_preview_full(inputs)
	return __fr.pagination_preview_full(inputs)
});
/**
* | output |
* | --- |
* | "Compact layout" |
*
* @param {Pagination_Preview_CompactInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const pagination_preview_compact = /** @type {((inputs?: Pagination_Preview_CompactInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pagination_Preview_CompactInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.pagination_preview_compact(inputs)
	return __fr.pagination_preview_compact(inputs)
});
/**
* | output |
* | --- |
* | "Document" |
*
* @param {File_Picker_Preview_Document_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const file_picker_preview_document_title = /** @type {((inputs?: File_Picker_Preview_Document_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<File_Picker_Preview_Document_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.file_picker_preview_document_title(inputs)
	return __fr.file_picker_preview_document_title(inputs)
});
/**
* | output |
* | --- |
* | "Drop a PDF or text file, or open the native file dialog." |
*
* @param {File_Picker_Preview_Document_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const file_picker_preview_document_description = /** @type {((inputs?: File_Picker_Preview_Document_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<File_Picker_Preview_Document_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.file_picker_preview_document_description(inputs)
	return __fr.file_picker_preview_document_description(inputs)
});
/**
* | output |
* | --- |
* | "Image" |
*
* @param {File_Picker_Preview_Image_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const file_picker_preview_image_title = /** @type {((inputs?: File_Picker_Preview_Image_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<File_Picker_Preview_Image_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.file_picker_preview_image_title(inputs)
	return __fr.file_picker_preview_image_title(inputs)
});
/**
* | output |
* | --- |
* | "Selected images use a managed local preview URL." |
*
* @param {File_Picker_Preview_Image_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const file_picker_preview_image_description = /** @type {((inputs?: File_Picker_Preview_Image_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<File_Picker_Preview_Image_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.file_picker_preview_image_description(inputs)
	return __fr.file_picker_preview_image_description(inputs)
});
/**
* | output |
* | --- |
* | "Selected image" |
*
* @param {File_Picker_Preview_Selected_Image_AltInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const file_picker_preview_selected_image_alt = /** @type {((inputs?: File_Picker_Preview_Selected_Image_AltInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<File_Picker_Preview_Selected_Image_AltInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.file_picker_preview_selected_image_alt(inputs)
	return __fr.file_picker_preview_selected_image_alt(inputs)
});
/**
* | output |
* | --- |
* | "Multiple files" |
*
* @param {File_Picker_Preview_Multiple_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const file_picker_preview_multiple_title = /** @type {((inputs?: File_Picker_Preview_Multiple_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<File_Picker_Preview_Multiple_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.file_picker_preview_multiple_title(inputs)
	return __fr.file_picker_preview_multiple_title(inputs)
});
/**
* | output |
* | --- |
* | "Upload files" |
*
* @param {Asset_Input_Preview_Upload_FilesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const asset_input_preview_upload_files = /** @type {((inputs?: Asset_Input_Preview_Upload_FilesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Asset_Input_Preview_Upload_FilesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.asset_input_preview_upload_files(inputs)
	return __fr.asset_input_preview_upload_files(inputs)
});
/**
* | output |
* | --- |
* | "Bulk upload" |
*
* @param {Asset_Input_Preview_Bulk_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const asset_input_preview_bulk_title = /** @type {((inputs?: Asset_Input_Preview_Bulk_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Asset_Input_Preview_Bulk_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.asset_input_preview_bulk_title(inputs)
	return __fr.asset_input_preview_bulk_title(inputs)
});
/**
* | output |
* | --- |
* | "Choose or drop several files. This demo doesn’t send them anywhere." |
*
* @param {Asset_Input_Preview_Upload_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const asset_input_preview_upload_description = /** @type {((inputs?: Asset_Input_Preview_Upload_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Asset_Input_Preview_Upload_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.asset_input_preview_upload_description(inputs)
	return __fr.asset_input_preview_upload_description(inputs)
});
/**
* | output |
* | --- |
* | "Drop files onto the table or select Upload. Nothing is sent to a server." |
*
* @param {Asset_Table_Preview_Actions_HintInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const asset_table_preview_actions_hint = /** @type {((inputs?: Asset_Table_Preview_Actions_HintInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Asset_Table_Preview_Actions_HintInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.asset_table_preview_actions_hint(inputs)
	return __fr.asset_table_preview_actions_hint(inputs)
});
/**
* | output |
* | --- |
* | "Table with files" |
*
* @param {Asset_Table_Preview_PopulatedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const asset_table_preview_populated = /** @type {((inputs?: Asset_Table_Preview_PopulatedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Asset_Table_Preview_PopulatedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.asset_table_preview_populated(inputs)
	return __fr.asset_table_preview_populated(inputs)
});
/**
* | output |
* | --- |
* | "Empty table" |
*
* @param {Asset_Table_Preview_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const asset_table_preview_empty = /** @type {((inputs?: Asset_Table_Preview_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Asset_Table_Preview_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.asset_table_preview_empty(inputs)
	return __fr.asset_table_preview_empty(inputs)
});
/**
* | output |
* | --- |
* | "Choose several documents at once or add more files to the current selection." |
*
* @param {File_Picker_Preview_Multiple_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const file_picker_preview_multiple_description = /** @type {((inputs?: File_Picker_Preview_Multiple_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<File_Picker_Preview_Multiple_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.file_picker_preview_multiple_description(inputs)
	return __fr.file_picker_preview_multiple_description(inputs)
});
/**
* | output |
* | --- |
* | "City {number}" |
*
* @param {Virtualized_Combobox_Preview_CityInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_city = /** @type {((inputs: Virtualized_Combobox_Preview_CityInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_CityInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_city(inputs)
	return __fr.virtualized_combobox_preview_city(inputs)
});
/**
* | output |
* | --- |
* | "Single selection" |
*
* @param {Virtualized_Combobox_Preview_Single_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_single_title = /** @type {((inputs?: Virtualized_Combobox_Preview_Single_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Single_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_single_title(inputs)
	return __fr.virtualized_combobox_preview_single_title(inputs)
});
/**
* | output |
* | --- |
* | "Search 1,000 options while only rendering the visible rows." |
*
* @param {Virtualized_Combobox_Preview_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_description = /** @type {((inputs?: Virtualized_Combobox_Preview_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_description(inputs)
	return __fr.virtualized_combobox_preview_description(inputs)
});
/**
* | output |
* | --- |
* | "Select a city" |
*
* @param {Virtualized_Combobox_Preview_Single_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_single_label = /** @type {((inputs?: Virtualized_Combobox_Preview_Single_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Single_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_single_label(inputs)
	return __fr.virtualized_combobox_preview_single_label(inputs)
});
/**
* | output |
* | --- |
* | "Select a city" |
*
* @param {Virtualized_Combobox_Preview_Single_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_single_placeholder = /** @type {((inputs?: Virtualized_Combobox_Preview_Single_PlaceholderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Single_PlaceholderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_single_placeholder(inputs)
	return __fr.virtualized_combobox_preview_single_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "No cities found." |
*
* @param {Virtualized_Combobox_Preview_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_empty = /** @type {((inputs?: Virtualized_Combobox_Preview_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_empty(inputs)
	return __fr.virtualized_combobox_preview_empty(inputs)
});
/**
* | output |
* | --- |
* | "Multiple selection" |
*
* @param {Virtualized_Combobox_Preview_Multiple_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_multiple_title = /** @type {((inputs?: Virtualized_Combobox_Preview_Multiple_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Multiple_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_multiple_title(inputs)
	return __fr.virtualized_combobox_preview_multiple_title(inputs)
});
/**
* | output |
* | --- |
* | "Select several cities and clear the entire selection at once." |
*
* @param {Virtualized_Combobox_Preview_Multiple_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_multiple_description = /** @type {((inputs?: Virtualized_Combobox_Preview_Multiple_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Multiple_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_multiple_description(inputs)
	return __fr.virtualized_combobox_preview_multiple_description(inputs)
});
/**
* | output |
* | --- |
* | "Select cities" |
*
* @param {Virtualized_Combobox_Preview_Multiple_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_multiple_label = /** @type {((inputs?: Virtualized_Combobox_Preview_Multiple_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Multiple_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_multiple_label(inputs)
	return __fr.virtualized_combobox_preview_multiple_label(inputs)
});
/**
* | output |
* | --- |
* | "Select cities" |
*
* @param {Virtualized_Combobox_Preview_Multiple_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_multiple_placeholder = /** @type {((inputs?: Virtualized_Combobox_Preview_Multiple_PlaceholderInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Multiple_PlaceholderInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_multiple_placeholder(inputs)
	return __fr.virtualized_combobox_preview_multiple_placeholder(inputs)
});
/**
* | output |
* | --- |
* | "Options with images and icons" |
*
* @param {Virtualized_Combobox_Preview_Details_TitleInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_details_title = /** @type {((inputs?: Virtualized_Combobox_Preview_Details_TitleInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Details_TitleInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_details_title(inputs)
	return __fr.virtualized_combobox_preview_details_title(inputs)
});
/**
* | output |
* | --- |
* | "Open the list to see thumbnails and file icons alongside each file’s name and type." |
*
* @param {Virtualized_Combobox_Preview_Details_DescriptionInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_details_description = /** @type {((inputs?: Virtualized_Combobox_Preview_Details_DescriptionInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Details_DescriptionInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_details_description(inputs)
	return __fr.virtualized_combobox_preview_details_description(inputs)
});
/**
* | output |
* | --- |
* | "Choose a file" |
*
* @param {Virtualized_Combobox_Preview_Details_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_details_label = /** @type {((inputs?: Virtualized_Combobox_Preview_Details_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Details_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_details_label(inputs)
	return __fr.virtualized_combobox_preview_details_label(inputs)
});
/**
* | output |
* | --- |
* | "No files found." |
*
* @param {Virtualized_Combobox_Preview_Details_EmptyInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const virtualized_combobox_preview_details_empty = /** @type {((inputs?: Virtualized_Combobox_Preview_Details_EmptyInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Virtualized_Combobox_Preview_Details_EmptyInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.virtualized_combobox_preview_details_empty(inputs)
	return __fr.virtualized_combobox_preview_details_empty(inputs)
});
/**
* | output |
* | --- |
* | "QR code for the entered URL" |
*
* @param {Qr_Code_Preview_LabelInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const qr_code_preview_label = /** @type {((inputs?: Qr_Code_Preview_LabelInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Qr_Code_Preview_LabelInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.qr_code_preview_label(inputs)
	return __fr.qr_code_preview_label(inputs)
});
/**
* | output |
* | --- |
* | "Website URL" |
*
* @param {Qr_Code_Preview_UrlInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const qr_code_preview_url = /** @type {((inputs?: Qr_Code_Preview_UrlInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Qr_Code_Preview_UrlInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.qr_code_preview_url(inputs)
	return __fr.qr_code_preview_url(inputs)
});
/**
* | output |
* | --- |
* | "Documentation page not found" |
*
* @param {Docs_Not_FoundInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_not_found = /** @type {((inputs?: Docs_Not_FoundInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Not_FoundInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_not_found(inputs)
	return __fr.docs_not_found(inputs)
});
/**
* | output |
* | --- |
* | "Could not load the documentation." |
*
* @param {Docs_Load_FailedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_load_failed = /** @type {((inputs?: Docs_Load_FailedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Load_FailedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_load_failed(inputs)
	return __fr.docs_load_failed(inputs)
});
/**
* | output |
* | --- |
* | "Try again" |
*
* @param {Docs_RetryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_retry = /** @type {((inputs?: Docs_RetryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_RetryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_retry(inputs)
	return __fr.docs_retry(inputs)
});
/**
* | output |
* | --- |
* | "Getting started" |
*
* @param {Docs_Section_Getting_StartedInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_getting_started = /** @type {((inputs?: Docs_Section_Getting_StartedInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_Getting_StartedInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_getting_started(inputs)
	return __fr.docs_section_getting_started(inputs)
});
/**
* | output |
* | --- |
* | "Components" |
*
* @param {Docs_Section_ComponentsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_components = /** @type {((inputs?: Docs_Section_ComponentsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_ComponentsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_components(inputs)
	return __fr.docs_section_components(inputs)
});
/**
* | output |
* | --- |
* | "Libraries" |
*
* @param {Docs_Section_LibrariesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_libraries = /** @type {((inputs?: Docs_Section_LibrariesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_LibrariesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_libraries(inputs)
	return __fr.docs_section_libraries(inputs)
});
/**
* | output |
* | --- |
* | "Providers" |
*
* @param {Docs_Section_ProvidersInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_providers = /** @type {((inputs?: Docs_Section_ProvidersInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_ProvidersInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_providers(inputs)
	return __fr.docs_section_providers(inputs)
});
/**
* | output |
* | --- |
* | "Services" |
*
* @param {Docs_Section_ServicesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_services = /** @type {((inputs?: Docs_Section_ServicesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_ServicesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_services(inputs)
	return __fr.docs_section_services(inputs)
});
/**
* | output |
* | --- |
* | "Modules" |
*
* @param {Docs_Section_ModulesInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_modules = /** @type {((inputs?: Docs_Section_ModulesInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_ModulesInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_modules(inputs)
	return __fr.docs_section_modules(inputs)
});
/**
* | output |
* | --- |
* | "@krak-stack/notifications" |
*
* @param {Docs_Section_NotificationsInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_notifications = /** @type {((inputs?: Docs_Section_NotificationsInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_NotificationsInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_notifications(inputs)
	return __fr.docs_section_notifications(inputs)
});
/**
* | output |
* | --- |
* | "Configuration" |
*
* @param {Docs_Section_ConfigurationInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_configuration = /** @type {((inputs?: Docs_Section_ConfigurationInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_ConfigurationInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_configuration(inputs)
	return __fr.docs_section_configuration(inputs)
});
/**
* | output |
* | --- |
* | "Registry" |
*
* @param {Docs_Section_RegistryInputs} inputs
* @param {{ locale?: "en" | "fr" }} options
* @returns {LocalizedString}
*/
export const docs_section_registry = /** @type {((inputs?: Docs_Section_RegistryInputs, options?: { locale?: "en" | "fr" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Docs_Section_RegistryInputs, { locale?: "en" | "fr" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "en") return __en.docs_section_registry(inputs)
	return __fr.docs_section_registry(inputs)
});