import Group from '../models/Group.js';
import User from '../models/User.js';
import Expense from '../models/Expense.js';

// @desc    Create new group
// @route   POST /api/groups
// @access  Private
export const createGroup = async (req, res) => {
  const { name, description, currency, members } = req.body;

  try {
    // Creator must be in the group members
    const memberIds = new Set(members || []);
    memberIds.add(req.user._id.toString());

    const group = await Group.create({
      name,
      description,
      currency: currency || 'USD',
      members: Array.from(memberIds),
      creator: req.user._id,
    });

    const populatedGroup = await Group.findById(group._id).populate('members', 'name email avatar');

    res.status(201).json({ success: true, data: populatedGroup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all groups for current user
// @route   GET /api/groups
// @access  Private
export const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate('members', 'name email avatar')
      .populate('creator', 'name email');
    res.json({ success: true, data: groups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single group details
// @route   GET /api/groups/:id
// @access  Private
export const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members', 'name email avatar')
      .populate('creator', 'name email');

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    // Verify user is member
    const isMember = group.members.some(m => m._id.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this group' });
    }

    res.json({ success: true, data: group });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update group details
// @route   PUT /api/groups/:id
// @access  Private
export const updateGroup = async (req, res) => {
  const { name, description, currency } = req.body;

  try {
    let group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    // Verify user is member
    const isMember = group.members.some(m => m.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this group' });
    }

    group.name = name || group.name;
    group.description = description || group.description;
    group.currency = currency || group.currency;

    const updatedGroup = await group.save();
    const populated = await Group.findById(updatedGroup._id).populate('members', 'name email avatar');

    res.json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete group
// @route   DELETE /api/groups/:id
// @access  Private
export const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    // Verify user is creator or member
    const isCreator = group.creator.toString() === req.user._id.toString();
    if (!isCreator) {
      return res.status(403).json({ success: false, message: 'Only the group creator can delete this group' });
    }

    await Group.findByIdAndDelete(req.params.id);
    // Delete all expenses linked to this group
    await Expense.deleteMany({ group: req.params.id });

    res.json({ success: true, message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Invite member by email
// @route   POST /api/groups/:id/invite
// @access  Private
export const inviteMember = async (req, res) => {
  const { email } = req.body;

  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    // Verify user is member
    const isMember = group.members.some(m => m.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const invitee = await User.findOne({ email: email.toLowerCase().trim() });
    if (!invitee) {
      return res.status(404).json({ success: false, message: 'User not registered. Tell them to sign up first!' });
    }

    const alreadyMember = group.members.some(m => m.toString() === invitee._id.toString());
    if (alreadyMember) {
      return res.status(400).json({ success: false, message: 'User is already a member of this group' });
    }

    group.members.push(invitee._id);
    await group.save();

    const populated = await Group.findById(group._id).populate('members', 'name email avatar');

    res.json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove member from group
// @route   DELETE /api/groups/:id/remove/:userId
// @access  Private
export const removeMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    // Verify user is creator or member removing themselves
    const isCreator = group.creator.toString() === req.user._id.toString();
    const isSelf = req.params.userId === req.user._id.toString();

    if (!isCreator && !isSelf) {
      return res.status(403).json({ success: false, message: 'Only the group creator can remove members' });
    }

    // Cannot remove creator
    if (req.params.userId === group.creator.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot remove the creator of the group' });
    }

    group.members = group.members.filter(m => m.toString() !== req.params.userId);
    await group.save();

    const populated = await Group.findById(group._id).populate('members', 'name email avatar');

    res.json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
